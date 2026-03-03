import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const uploadsDir = path.join(process.cwd(), "uploads");
const manifestPath = path.join(uploadsDir, "manifest.json");

type UploadManifest = {
  mss?: StoredUpload;
  sov?: StoredUpload;
  vc?: StoredUpload;
};

type StoredUpload = {
  storedAs: string;
  originalName: string;
  uploadedAt: string;
};

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const slot = formData.get("slot");

    if (!(file instanceof File)) {
      return new Response("Missing file.", { status: 400 });
    }

    if (typeof slot !== "string" || !["mss", "sov", "vc"].includes(slot)) {
      return new Response("Missing or invalid slot.", { status: 400 });
    }

    await mkdir(uploadsDir, { recursive: true });

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storedAs = `${slot}-${timestamp}-${safeName}`;
    const fullPath = path.join(uploadsDir, storedAs);

    await writeFile(fullPath, buffer);

    let manifest: UploadManifest = {};
    try {
      const existing = await readFile(manifestPath, "utf-8");
      manifest = JSON.parse(existing) as UploadManifest;
    } catch (_error) {
      manifest = {};
    }

    const entry: StoredUpload = {
      storedAs,
      originalName: file.name,
      uploadedAt: new Date().toISOString()
    };

    manifest[slot] = entry;
    await writeFile(manifestPath, JSON.stringify(manifest, null, 2), "utf-8");

    return Response.json({ storedAs });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed.";
    return new Response(message, { status: 500 });
  }
}
