import { readFile } from "node:fs/promises";
import path from "node:path";

type SummaryRow = {
  date: string;
  series: Record<string, number>;
  totalAll: number;
};

const projectRoot = path.resolve(process.cwd(), "..");
const outDir = path.join(projectRoot, "out");
const predictionsPath = path.join(outDir, "predictions.csv");

export async function GET() {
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
    return Response.json({ rows: [] });
  }

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const dateIdx = headers.indexOf("date");
  const revenueIdx = headers.indexOf("pred_revenue");
  const brandIdx = headers.indexOf("brand");
  const sourceIdx = headers.indexOf("source_type");

  if (dateIdx === -1 || revenueIdx === -1 || brandIdx === -1) {
    return new Response("predictions.csv missing required columns.", {
      status: 400
    });
  }

  const brandTotals = new Map<string, number>();
  const vcBrands = new Set<string>();
  const monthBrandTotals = new Map<string, Map<string, number>>();

  for (const row of rows.slice(1)) {
    const dateRaw = row[dateIdx];
    if (!dateRaw) continue;
    const date = new Date(dateRaw);
    if (Number.isNaN(date.getTime())) continue;
    const key = date.toISOString().slice(0, 10);
    const revenue = parseNumber(row[revenueIdx]);
    const brand = row[brandIdx] ? row[brandIdx].trim() : "Unknown";
    const source = sourceIdx !== -1 ? row[sourceIdx]?.trim().toLowerCase() : "";

    brandTotals.set(brand, (brandTotals.get(brand) ?? 0) + revenue);
    if (source === "vc") {
      vcBrands.add(brand);
    }

    const monthMap = monthBrandTotals.get(key) ?? new Map<string, number>();
    monthMap.set(brand, (monthMap.get(brand) ?? 0) + revenue);
    monthBrandTotals.set(key, monthMap);
  }

  const topBrands = Array.from(brandTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([brand]) => brand);

  const selectedBrands = Array.from(new Set([...topBrands, ...vcBrands]));

  const summary: SummaryRow[] = Array.from(monthBrandTotals.entries())
    .map(([date, monthMap]) => {
      const series: Record<string, number> = {};
      let totalAll = 0;
      for (const [brand, value] of monthMap.entries()) {
        totalAll += value;
        if (selectedBrands.includes(brand)) {
          series[brand] = value;
        }
      }
      for (const brand of selectedBrands) {
        if (!(brand in series)) {
          series[brand] = 0;
        }
      }
      return { date, series, totalAll };
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  return Response.json({
    rows: summary,
    brands: selectedBrands,
    topBrands,
    vcBrands: Array.from(vcBrands)
  });
}

function parseNumber(value: string | undefined) {
  if (!value) return 0;
  const cleaned = value.replace(/[$,]/g, "").trim();
  const num = Number.parseFloat(cleaned);
  return Number.isNaN(num) ? 0 : num;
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
