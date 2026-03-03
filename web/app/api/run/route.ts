import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

type RunResult = {
  ok: boolean;
  stdout: string;
  stderr: string;
  outputs?: {
    outDir: string;
    files: string[];
  };
};

const uploadsDir = path.join(process.cwd(), "uploads");
const manifestPath = path.join(uploadsDir, "manifest.json");
const vcBrandMapPath = path.join(uploadsDir, "vc_brand_map.json");
const projectRoot = path.resolve(process.cwd(), "..");
const outDir = path.join(projectRoot, "out");

export async function POST() {
  let manifest: UploadManifest;
  try {
    const raw = await readFile(manifestPath, "utf-8");
    manifest = JSON.parse(raw) as UploadManifest;
  } catch (_error) {
    return new Response("No uploads found yet.", { status: 400 });
  }

  if (!manifest.mss || !manifest.sov) {
    return new Response("Upload MSS and SOV files before running.", { status: 400 });
  }

  const mssPath = path.join(uploadsDir, manifest.mss.storedAs);
  const sovPath = path.join(uploadsDir, manifest.sov.storedAs);
  const vcPath = manifest.vc ? path.join(uploadsDir, manifest.vc.storedAs) : null;

  const args = [
    "-m",
    "modeling.run_from_inputs",
    "--mss",
    mssPath,
    "--sov",
    sovPath,
    "--out-dir",
    outDir
  ];

  if (vcPath) {
    args.push("--vc", vcPath);
    try {
      await access(vcBrandMapPath);
      args.push("--vc-brand-map", vcBrandMapPath);
    } catch (_error) {
      // No brand map saved yet.
    }
  }

  const result = await runPython(args, projectRoot);
  const status = result.ok ? 200 : 500;
  return Response.json(result, { status });
}

function runPython(args: string[], cwd: string): Promise<RunResult> {
  return new Promise((resolve) => {
    const child = spawn("python", args, { cwd });
    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (data) => {
      stdout += data.toString();
    });
    child.stderr.on("data", (data) => {
      stderr += data.toString();
    });
    child.on("close", (code) => {
      resolve({
        ok: code === 0,
        stdout,
        stderr,
        outputs: code === 0
          ? {
              outDir,
              files: [
                "overrides_monthly.xlsx",
                "predictions.csv",
                "metrics.json"
              ]
            }
          : undefined
      });
    });
  });
}
