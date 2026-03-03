"use client";

import { useState } from "react";

type UploadStatus = "idle" | "uploading" | "success" | "error";
type SummaryRow = {
  date: string;
  series: Record<string, number>;
  totalAll: number;
};

type UploadCardProps = {
  label: string;
  slot: "mss" | "sov" | "vc";
  description: string;
  onUploadSuccess?: () => void;
};

export default function HomePage() {
  const [runStatus, setRunStatus] = useState<UploadStatus>("idle");
  const [runMessage, setRunMessage] = useState<string>("");
  const [runOutput, setRunOutput] = useState<string[]>([]);
  const [summary, setSummary] = useState<SummaryRow[]>([]);
  const [summaryBrands, setSummaryBrands] = useState<string[]>([]);
  const [summaryMeta, setSummaryMeta] = useState<{
    topBrands: string[];
    vcBrands: string[];
  }>({ topBrands: [], vcBrands: [] });
  const [monthlyStatus, setMonthlyStatus] = useState<UploadStatus>("idle");
  const [monthlyMessage, setMonthlyMessage] = useState<string>("");
  const [monthlyFiles, setMonthlyFiles] = useState<string[]>([]);
  const [clientName, setClientName] = useState<string>("Quest Override");
  const [summaryStatus, setSummaryStatus] = useState<UploadStatus>("idle");
  const [vcBrand, setVcBrand] = useState<string>("");
  const [vcBrandStatus, setVcBrandStatus] = useState<UploadStatus>("idle");
  const [vcBrandMessage, setVcBrandMessage] = useState<string>("");

  async function handleRun() {
    setRunStatus("uploading");
    setRunMessage("");
    setRunOutput([]);

    try {
      const response = await fetch("/api/run", { method: "POST" });
      const text = await response.text();
      let payload: {
        outputs?: { files: string[] };
        stdout?: string;
        stderr?: string;
        ok?: boolean;
      } | null = null;

      try {
        payload = JSON.parse(text) as typeof payload;
      } catch (_error) {
        payload = null;
      }

      if (!response.ok) {
        const message = payload?.stderr || payload?.stdout || text || "Run failed.";
        throw new Error(message);
      }

      setRunStatus("success");
      setRunMessage(payload?.stdout || "Model finished.");
      setRunOutput(payload?.outputs?.files ?? []);
      if (payload?.stderr) {
        setRunMessage(payload.stderr);
      }
      await loadSummary();
    } catch (error) {
      setRunStatus("error");
      setRunMessage(error instanceof Error ? error.message : "Run failed.");
    }
  }

  async function loadSummary() {
    setSummaryStatus("uploading");
    try {
      const response = await fetch("/api/summary");
      const text = await response.text();
      if (!response.ok) {
        throw new Error(text || "Summary failed.");
      }
      const payload = JSON.parse(text) as {
        rows: SummaryRow[];
        brands?: string[];
        topBrands?: string[];
        vcBrands?: string[];
      };
      setSummary(payload.rows ?? []);
      setSummaryBrands(payload.brands ?? []);
      setSummaryMeta({
        topBrands: payload.topBrands ?? [],
        vcBrands: payload.vcBrands ?? []
      });
      setSummaryStatus("success");
    } catch (error) {
      setSummaryStatus("error");
      setSummary([]);
      setSummaryBrands([]);
      setSummaryMeta({ topBrands: [], vcBrands: [] });
    }
  }

  async function handleMonthlyFiles() {
    setMonthlyStatus("uploading");
    setMonthlyMessage("");
    setMonthlyFiles([]);
    try {
      const response = await fetch("/api/monthly-files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientName })
      });
      const text = await response.text();
      let payload: { outDir?: string; files?: string[] } | null = null;
      try {
        payload = JSON.parse(text) as typeof payload;
      } catch (_error) {
        payload = null;
      }

      if (!response.ok) {
        throw new Error(text || "Monthly file generation failed.");
      }

      setMonthlyStatus("success");
      setMonthlyMessage(payload?.outDir ? `Saved to ${payload.outDir}` : "Done.");
      setMonthlyFiles(payload?.files ?? []);
    } catch (error) {
      setMonthlyStatus("error");
      setMonthlyMessage(error instanceof Error ? error.message : "Monthly file generation failed.");
    }
  }

  async function loadVcBrandMap() {
    setVcBrandStatus("uploading");
    setVcBrandMessage("");
    try {
      const response = await fetch("/api/vc-brand-map");
      const text = await response.text();
      if (!response.ok) {
        setVcBrand("");
        setVcBrandStatus("error");
        setVcBrandMessage(text || "Upload a VC file first.");
        return;
      }
      const payload = JSON.parse(text) as { defaultBrand?: string };
      setVcBrand(payload.defaultBrand ?? "");
      setVcBrandStatus("success");
    } catch (error) {
      setVcBrand("");
      setVcBrandStatus("error");
      setVcBrandMessage(error instanceof Error ? error.message : "Load failed.");
    }
  }

  async function saveVcBrandMap() {
    setVcBrandStatus("uploading");
    setVcBrandMessage("");
    const defaultBrand = vcBrand.trim();
    try {
      const response = await fetch("/api/vc-brand-map", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ defaultBrand })
      });
      const text = await response.text();
      if (!response.ok) {
        throw new Error(text || "Save failed.");
      }
      setVcBrandStatus("success");
      setVcBrandMessage("VC brand overrides saved.");
    } catch (error) {
      setVcBrandStatus("error");
      setVcBrandMessage(error instanceof Error ? error.message : "Save failed.");
    }
  }

  return (
    <main className="container">
      <header className="page-header">
        <h1 className="page-title">Quest Overrides Inputs Intake</h1>
        <p className="subtitle">
          Upload the latest MSS, SOV, and VC data to feed the current model.
        </p>
      </header>

      <section className="grid-cards">
        <UploadCard
          label="MSS"
          slot="mss"
          description="Monthly sales signals from MSS."
        />
        <UploadCard
          label="SOV"
          slot="sov"
          description="Clickshare and traffic signals from SOV."
        />
        <UploadCard
          label="VC Data"
          slot="vc"
          description="Vendor Central overrides (Date, ASIN, Revenue, Units)."
          onUploadSuccess={loadVcBrandMap}
        />
      </section>

      <section className="section-card">
        <div className="card">
          <div className="card-header">
            <div>
              <h2>VC Brand Overrides</h2>
              <p className="muted">
                Add brands for VC ASINs that are missing from MSS/SOV. These will
                be applied only when brand is unknown.
              </p>
            </div>
            <span className={`badge ${getStatusClass(vcBrandStatus)}`}>
              {vcBrandStatus}
            </span>
          </div>

          <div className="run-actions">
            <div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={loadVcBrandMap}
                disabled={vcBrandStatus === "uploading"}
              >
                {vcBrandStatus === "uploading" ? "Loading..." : "Load VC ASINs"}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={saveVcBrandMap}
                disabled={vcBrandStatus === "uploading"}
                style={{ marginLeft: "0.5rem" }}
              >
                Save Overrides
              </button>
            </div>
            {vcBrandMessage && (
              <span className={`message ${vcBrandStatus}`}>{vcBrandMessage}</span>
            )}
          </div>

          <label className="form-field">
            <span className="muted">Brand for all VC ASINs</span>
            <input
              type="text"
              value={vcBrand}
              onChange={(event) => setVcBrand(event.target.value)}
              placeholder="e.g., Brand Name"
            />
          </label>
        </div>
      </section>

      <section className="section-card">
        <div className="card">
          <h2>Current Model</h2>
          <p className="muted">
            The Python model lives in `modeling/` and is now wired to this UI.
            Upload MSS and SOV, then run the model to generate outputs.
          </p>
          <div className="run-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleRun}
              disabled={runStatus === "uploading"}
            >
              {runStatus === "uploading" ? "Running..." : "Run Model"}
            </button>
            {runMessage && (
              <span className={`message ${runStatus}`}>{runMessage}</span>
            )}
            {runOutput.length > 0 && (
              <div className="run-output">
                <p>Outputs written to `out/`:</p>
                <ul>
                  {runOutput.map((file) => (
                    <li key={file}>{file}</li>
                  ))}
                </ul>
              </div>
            )}
            {runStatus === "success" && (
              <a
                className="btn btn-secondary"
                href={`/api/monthly-files?latest=1&client=${encodeURIComponent(clientName)}`}
              >
                <i className="fas fa-download" aria-hidden="true" />
                Download Latest Month
              </a>
            )}
            <label className="form-field">
              <span className="muted">Client Name for Monthly Files</span>
              <input
                type="text"
                value={clientName}
                onChange={(event) => setClientName(event.target.value)}
              />
            </label>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleMonthlyFiles}
              disabled={monthlyStatus === "uploading"}
            >
              {monthlyStatus === "uploading"
                ? "Generating Monthly Files..."
                : "Generate Monthly Files"}
            </button>
            {monthlyMessage && (
              <span className={`message ${monthlyStatus}`}>{monthlyMessage}</span>
            )}
            {monthlyFiles.length > 0 && (
              <div className="run-output">
                <p>Monthly files:</p>
                <ul>
                  {monthlyFiles.map((file) => (
                    <li key={file}>{file}</li>
                  ))}
                </ul>
              </div>
            )}
            {summaryStatus === "error" && (
              <span className="message error">
                Summary could not be loaded. Run the model first.
              </span>
            )}
          </div>
        </div>
      </section>

      {summary.length > 0 && (
        <section className="section-card">
          <div className="card">
            <div className="card-header">
              <div>
                <h2>Monthly Output Summary</h2>
                <p className="muted">
                  Lines show the top 3 brands by revenue plus any VC override
                  brands. Totals sum all brands.
                </p>
              </div>
            </div>

            <div className="chart">
              <LineChart data={summary} brands={summaryBrands} />
            </div>

            <div className="table-container">
              <div className="summary-meta muted">
                <span>
                  Top 3: {summaryMeta.topBrands.join(", ") || "N/A"}
                </span>
                <span>
                  VC Brands: {summaryMeta.vcBrands.join(", ") || "None"}
                </span>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>Brand</th>
                    {buildYearGroups(summary).map((group) => (
                      <th key={group.year} colSpan={group.count}>
                        {group.year}
                      </th>
                    ))}
                  </tr>
                  <tr>
                    <th />
                    {summary.map((row) => (
                      <th key={row.date}>{formatMonth(row.date)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {summaryBrands.map((brand) => (
                    <tr key={brand}>
                      <td>{brand}</td>
                      {summary.map((row) => (
                        <td key={row.date}>{formatMillions(row.series[brand] ?? 0)}</td>
                      ))}
                    </tr>
                  ))}
                  <tr className="total-row">
                    <td>Total (All Brands)</td>
                    {summary.map((row) => (
                      <td key={row.date}>{formatMillions(row.totalAll)}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

function UploadCard({ label, slot, description, onUploadSuccess }: UploadCardProps) {
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [filename, setFilename] = useState<string>("");
  const [message, setMessage] = useState<string>("");

  async function handleUpload(formData: FormData) {
    const file = formData.get("file") as File | null;
    if (!file || file.size === 0) {
      setStatus("error");
      setMessage("Select a file before uploading.");
      return;
    }

    setStatus("uploading");
    setMessage("");

    const payload = new FormData();
    payload.set("file", file);
    payload.set("slot", slot);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: payload
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Upload failed.");
      }

      const result = (await response.json()) as { storedAs: string };
      setStatus("success");
      setMessage(`Stored as ${result.storedAs}`);
      onUploadSuccess?.();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Upload failed.");
    }
  }

  return (
    <form
      className="card"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        await handleUpload(data);
      }}
    >
      <div className="card-header">
        <div>
          <h2>{label}</h2>
          <p className="muted">{description}</p>
        </div>
        <span className={`badge ${getStatusClass(status)}`}>{status}</span>
      </div>

      <label className="form-field">
        <input
          type="file"
          name="file"
          onChange={(event) => {
            const file = event.target.files?.[0];
            setFilename(file ? file.name : "");
            setStatus("idle");
            setMessage("");
            if (file) {
              const data = new FormData();
              data.set("file", file);
              data.set("slot", slot);
              void handleUpload(data);
            }
          }}
        />
        <small>{filename ? filename : "Choose file"}</small>
      </label>

      <div className="card-actions">
        {status === "uploading" && (
          <span className="muted">
            <i className="fas fa-spinner fa-spin" aria-hidden="true" /> Uploading...
          </span>
        )}
        {message && <span className={`message ${status}`}>{message}</span>}
      </div>
    </form>
  );
}

function getStatusClass(status: UploadStatus) {
  if (status === "success") return "badge-green";
  if (status === "uploading") return "badge-yellow";
  if (status === "error") return "badge-red";
  return "badge-neutral";
}

function formatCurrency(value: number) {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  });
}

function formatMillions(value: number) {
  if (value >= 1_000_000) {
    const millions = value / 1_000_000;
    return `${millions.toFixed(1)}M`;
  }
  if (value >= 1_000) {
    const thousands = value / 1_000;
    return `${thousands.toFixed(1)}K`;
  }
  return value.toFixed(0);
}

function formatMonth(dateString: string) {
  const date = parseDateOnly(dateString);
  if (!date) return dateString;
  return date.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
}

function buildYearGroups(rows: SummaryRow[]) {
  const groups: { year: string; count: number }[] = [];
  for (const row of rows) {
    const date = parseDateOnly(row.date);
    const year = date ? String(date.getUTCFullYear()) : "Unknown";
    const last = groups[groups.length - 1];
    if (!last || last.year !== year) {
      groups.push({ year, count: 1 });
    } else {
      last.count += 1;
    }
  }
  return groups;
}

function parseDateOnly(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;
  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10) - 1;
  const day = Number.parseInt(match[3], 10);
  const date = new Date(Date.UTC(year, month, day));
  return Number.isNaN(date.getTime()) ? null : date;
}

function totalForRow(row: SummaryRow) {
  return Object.values(row.series).reduce((sum, value) => sum + value, 0);
}

const palette = ["#0bbbdf", "#ff9900", "#27ae60", "#7f8c8d", "#8e44ad"];

function LineChart({ data, brands }: { data: SummaryRow[]; brands: string[] }) {
  const width = 900;
  const height = 260;
  const padding = 40;

  const maxY = Math.max(
    0,
    ...data.flatMap((row) => brands.map((brand) => row.series[brand] ?? 0))
  );
  const safeMax = maxY > 0 ? maxY : 1;

  const lineSeries = brands.map((brand, seriesIndex) => {
    const points = data.map((row, index) => {
      const x =
        padding +
        (index / Math.max(data.length - 1, 1)) * (width - padding * 2);
      const y =
        height -
        padding -
        ((row.series[brand] ?? 0) / safeMax) * (height - padding * 2);
      return `${x},${y}`;
    });
    return {
      brand,
      color: palette[seriesIndex % palette.length],
      points: points.join(" ")
    };
  });

  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Summary chart">
      <line
        x1={padding}
        y1={height - padding}
        x2={width - padding}
        y2={height - padding}
        stroke="#dddddd"
        strokeWidth="1"
      />
      <line
        x1={padding}
        y1={padding}
        x2={padding}
        y2={height - padding}
        stroke="#dddddd"
        strokeWidth="1"
      />
      {lineSeries.map((series) => (
        <polyline
          key={series.brand}
          points={series.points}
          fill="none"
          stroke={series.color}
          strokeWidth="2.5"
        />
      ))}
      <g transform={`translate(${padding}, ${padding - 20})`}>
        {lineSeries.map((series, index) => (
          <g key={series.brand} transform={`translate(${index * 160}, 0)`}>
            <rect width="10" height="10" fill={series.color} />
            <text x="14" y="10" fontSize="12" fill="#666">
              {series.brand}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}
