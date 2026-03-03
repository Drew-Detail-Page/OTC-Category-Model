import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";

type PredictionRow = {
  date: string;
  asin: string;
  brand: string;
  pred_units: string;
};

const projectRoot = path.resolve(process.cwd(), "..");
const outDir = path.join(projectRoot, "out");
const predictionsPath = path.join(outDir, "predictions.csv");
const monthlyDir = path.join(outDir, "monthly_files");

export async function POST(request: Request) {
  let clientName = "Quest Override";
  try {
    const body = (await request.json()) as { clientName?: string };
    if (body?.clientName) {
      clientName = body.clientName;
    }
  } catch (_error) {
    clientName = "Quest Override";
  }
  let raw: string;
  try {
    raw = await readFile(predictionsPath, "utf-8");
  } catch (_error) {
    return new Response("predictions.csv not found. Run the model first.", {
      status: 404
    });
  }

  const rows = parseCsv(raw);
  if (rows.length === 0) {
    return new Response("predictions.csv is empty.", { status: 400 });
  }

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const dateIdx = headers.indexOf("date");
  const asinIdx = headers.indexOf("asin");
  const brandIdx = headers.indexOf("brand");
  const unitsIdx = headers.indexOf("pred_units");

  if (dateIdx === -1 || asinIdx === -1 || brandIdx === -1 || unitsIdx === -1) {
    return new Response("predictions.csv missing required columns.", {
      status: 400
    });
  }

  const byMonth = new Map<string, Map<string, PredictionRow>>();
  for (const row of rows.slice(1)) {
    const dateRaw = row[dateIdx];
    if (!dateRaw) continue;
    const date = new Date(dateRaw);
    if (Number.isNaN(date.getTime())) continue;
    const monthKey = date.toISOString().slice(0, 7);
    const entry: PredictionRow = {
      date: date.toISOString().slice(0, 10),
      asin: row[asinIdx] ?? "",
      brand: row[brandIdx] ?? "",
      pred_units: row[unitsIdx] ?? ""
    };
    const map = byMonth.get(monthKey) ?? new Map<string, PredictionRow>();
    const asinKey = entry.asin.trim();
    if (!map.has(asinKey)) {
      map.set(asinKey, entry);
    }
    byMonth.set(monthKey, map);
  }

  await mkdir(monthlyDir, { recursive: true });
  const files: string[] = [];
  const clientSlug = sanitizeFilePart(clientName);

  for (const [monthKey, entryMap] of byMonth.entries()) {
    const entries = Array.from(entryMap.values());
    const [year, month] = monthKey.split("-");
    const monthIndex = Number.parseInt(month, 10) - 1;
    const start = new Date(Number(year), monthIndex, 1);
    const end = new Date(Number(year), monthIndex + 1, 0);

    const headerRow = [
      "Program=[Retail]",
      "Distributor View=[Manufacturing]",
      "View By=[ASIN]",
      "Countries=[US]",
      `Businesses=[${clientName}]`,
      "Locale=[en_US]",
      "Currency=[USD]",
      "Reporting Range=[Month]",
      `Viewing Range=[${formatDate(start, "short", false)}-${formatDate(end, "long", true)}]`,
      `Report Updated=[${formatDate(end, "short", true)}]`
    ];

    const columns = [
      "ASIN",
      "Product Title",
      "Brand",
      "Ordered Revenue",
      "Ordered Units",
      "Shipped Revenue",
      "Shipped COGS",
      "Shipped Units",
      "Customer Returns"
    ];

    const lines: string[] = [];
    lines.push(serializeCsvRow(headerRow));
    lines.push(serializeCsvRow(columns));

    for (const row of entries) {
      lines.push(
        serializeCsvRow([
          row.asin,
          "",
          row.brand,
          "",
          row.pred_units,
          "",
          "",
          "",
          ""
        ])
      );
    }

    const fileName = `Sales_ASIN_Manufacturing_Retail_UnitedStates_Monthly_${formatDateForFile(
      start
    )}_${formatDateForFile(end)}.csv`;
    const filePath = path.join(monthlyDir, fileName);
    await writeFile(filePath, lines.join("\n"), "utf-8");
    files.push(fileName);
  }

  return Response.json({ outDir: "out/monthly_files", files, client: clientSlug });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const latest = searchParams.get("latest");
  const client = sanitizeFilePart(searchParams.get("client") ?? "");

  if (latest !== "1") {
    return new Response("Unsupported request.", { status: 400 });
  }

  let entries: string[];
  try {
    entries = await readdir(monthlyDir);
  } catch (_error) {
    return new Response("No monthly files found. Generate them first.", {
      status: 404
    });
  }

  const prefix = client ? `monthly_override_${client}_` : "monthly_override_";
  const candidates = entries
    .filter((name) => name.startsWith(prefix) && name.endsWith(".csv"))
    .sort()
    .reverse();

  if (candidates.length === 0) {
    return new Response("No monthly files found. Generate them first.", {
      status: 404
    });
  }

  const latestFile = candidates[0];
  const filePath = path.join(monthlyDir, latestFile);

  try {
    await stat(filePath);
  } catch (_error) {
    return new Response("Latest file not found. Generate them first.", {
      status: 404
    });
  }

  const data = await readFile(filePath);
  return new Response(data, {
    status: 200,
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="${latestFile}"`
    }
  });
}

function sanitizeFilePart(value: string) {
  return value.replace(/[^a-zA-Z0-9_-]/g, "_");
}

function formatDate(date: Date, format: "short" | "long", padDay: boolean) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const dayRaw = String(date.getDate());
  const day = padDay ? dayRaw.padStart(2, "0") : dayRaw;
  const yearFull = date.getFullYear();
  const yearShort = String(yearFull).slice(-2);
  if (format === "short") {
    return `${month}/${day}/${yearShort}`;
  }
  return `${month}/${String(date.getDate()).padStart(2, "0")}/${yearFull}`;
}

function formatDateForFile(date: Date) {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const year = date.getFullYear();
  return `${month}-${day}-${year}`;
}

function serializeCsvRow(values: string[]) {
  return values
    .map((value) => {
      const str = value ?? "";
      if (str.includes('"')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      if (str.includes(",") || str.includes("\n")) {
        return `"${str}"`;
      }
      return str;
    })
    .join(",");
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let current: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"' && inQuotes && next === '"') {
      field += '"';
      i += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === "," && !inQuotes) {
      current.push(field);
      field = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") {
        i += 1;
      }
      current.push(field);
      rows.push(current);
      current = [];
      field = "";
      continue;
    }

    field += char;
  }

  if (field.length > 0 || current.length > 0) {
    current.push(field);
    rows.push(current);
  }

  return rows;
}
