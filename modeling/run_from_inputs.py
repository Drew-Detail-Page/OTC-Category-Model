import argparse
import json
from pathlib import Path

import pandas as pd

from .config import ModelConfig
from .data.ingest import read_mss_file, read_sov_file, read_vc_overrides
from .features.traffic import aggregate_traffic
from .features.joins import build_model_table
from .features.asp import apply_asp_fallback
from .model.calibrate import calibrate_all_months
from .model.predict import predict_revenue
from .eval.ranking import ranking_metrics
from .eval.accuracy import brand_wape, category_total_error
from .output.export import export_overrides


def run_pipeline_from_inputs(
    mss_path: str,
    sov_path: str,
    vc_path: str | None,
    out_dir: str,
    start_date: str | None,
    end_date: str | None,
    skip_no_mss: bool,
):
    cfg = ModelConfig()
    out_path = Path(out_dir)
    out_path.mkdir(parents=True, exist_ok=True)

    sov = read_sov_file(sov_path)
    mss = read_mss_file(mss_path)

    # Enforce date window (monthly from Aug 2023 by default)
    start_date = pd.to_datetime(start_date or cfg.start_date)
    sov = sov[sov["date"] >= start_date].copy()
    mss = mss[mss["date"] >= start_date].copy()
    if end_date:
        end_dt = pd.to_datetime(end_date)
        sov = sov[sov["date"] <= end_dt].copy()
        mss = mss[mss["date"] <= end_dt].copy()

    traffic = aggregate_traffic(sov)

    df = build_model_table(traffic, mss)
    if skip_no_mss:
        df = df[df["date"].isin(mss["date"].unique())].copy()

    vc = read_vc_overrides(vc_path)
    if vc is not None:
        df = df.merge(vc, on=["asin", "date"], how="left")
        override_mask = df["vc_revenue"].notna()
        if "source_type" not in df.columns:
            df["source_type"] = "unknown"
        df.loc[override_mask, "source_type"] = "vc"
        df.loc[override_mask, "sales_revenue"] = df.loc[override_mask, "vc_revenue"]
        df.loc[override_mask, "sales_units"] = df.loc[override_mask, "vc_units"]
        valid_units = override_mask & df["vc_units"].notna() & (df["vc_units"] > 0)
        df.loc[valid_units, "asp"] = (
            df.loc[valid_units, "vc_revenue"] / df.loc[valid_units, "vc_units"]
        )
    else:
        df["source_type"] = "unknown"

    df = apply_asp_fallback(df)

    cal = calibrate_all_months(
        df,
        traffic_floor=cfg.traffic_floor,
        min_rows=cfg.min_calibration_rows,
        pooled_min_rows=cfg.pooled_min_rows,
        source_type_filter="vc",
    )

    df = predict_revenue(df, cal, traffic_floor=cfg.traffic_floor)
    df["pred_units"] = df["pred_revenue"] / df["asp_filled"]

    if vc is not None:
        override_mask = df["vc_revenue"].notna()
        df.loc[override_mask, "pred_revenue"] = df.loc[override_mask, "vc_revenue"]
        if "vc_units" in df.columns:
            df.loc[override_mask, "pred_units"] = df.loc[override_mask, "vc_units"]

    # Metrics
    rank = ranking_metrics(df)
    wape_by_brand = brand_wape(df)
    cat_err = category_total_error(df)

    metrics = {
        "ranking": rank,
        "brand_wape": wape_by_brand,
        "category_total_error": cat_err,
    }

    export_overrides(df, str(out_path / "overrides_monthly.xlsx"))
    df.to_csv(out_path / "predictions.csv", index=False)
    with open(out_path / "metrics.json", "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--mss", required=True)
    parser.add_argument("--sov", required=True)
    parser.add_argument("--vc", default=None)
    parser.add_argument("--out-dir", required=True)
    parser.add_argument("--start-date", default=None)
    parser.add_argument("--end-date", default=None)
    parser.add_argument("--skip-no-mss", action="store_true")
    args = parser.parse_args()

    run_pipeline_from_inputs(
        args.mss,
        args.sov,
        args.vc,
        args.out_dir,
        args.start_date,
        args.end_date,
        args.skip_no_mss,
    )


if __name__ == "__main__":
    main()
