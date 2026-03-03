import { readFile, stat } from "node:fs/promises";
import path from "node:path";

const allowedFiles = new Set([
  "predictions.csv",
  "overrides_monthly.xlsx",
  "metrics.json"
]);

const projectRoot = path.resolve(process.cwd(), "..");
const outDir = path.join(projectRoot, "out");

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const file = searchParams.get("file");

  if (!file || !allowedFiles.has(file)) {
    return new Response("Invalid file request.", { status: 400 });
  }

  const targetPath = path.join(outDir, file);

  try {
    await stat(targetPath);
  } catch (_error) {
    return new Response("File not found. Run the model first.", { status: 404 });
  }

  const data = await readFile(targetPath);
  const contentType = file.endsWith(".xlsx")
    ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    : file.endsWith(".json")
      ? "application/json"
      : "text/csv";

  return new Response(data, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${file}"`
    }
  });
}
