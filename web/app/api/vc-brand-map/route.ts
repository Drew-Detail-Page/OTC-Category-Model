import { access, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type UploadManifest = {
  vc?: StoredUpload;
};

type StoredUpload = {
  storedAs: string;
  originalName: string;
  uploadedAt: string;
};

const uploadsDir = path.join(process.cwd(), "uploads");
const manifestPath = path.join(uploadsDir, "manifest.json");
const vcBrandMapPath = path.join(uploadsDir, "vc_brand_map.json");

export async function GET() {
  let manifest: UploadManifest;
  try {
    const raw = await readFile(manifestPath, "utf-8");
    manifest = JSON.parse(raw) as UploadManifest;
  } catch (_error) {
    return new Response("No uploads found yet.", { status: 400 });
  }

  if (!manifest.vc) {
    return new Response("Upload a VC file first.", { status: 400 });
  }

  let defaultBrand = "";
  try {
    await access(vcBrandMapPath);
    const raw = await readFile(vcBrandMapPath, "utf-8");
    const data = JSON.parse(raw) as {
      defaultBrand?: string;
      default_brand?: string;
    };
    defaultBrand = String(data.defaultBrand ?? data.default_brand ?? "").trim();
  } catch (_error) {
    defaultBrand = "";
  }

  return Response.json({ defaultBrand });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { defaultBrand?: string };
    const defaultBrand = String(body.defaultBrand ?? "").trim();
    await writeFile(vcBrandMapPath, JSON.stringify({ defaultBrand }, null, 2), "utf-8");
    return Response.json({ ok: true, defaultBrand });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Save failed.";
    return new Response(message, { status: 500 });
  }
}
