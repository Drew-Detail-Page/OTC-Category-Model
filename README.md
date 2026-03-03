# Ecommerce Sales Estimation (Laxatives) - Python Model

This project builds a monthly, traffic-driven sales estimation model from the
`Quest_Overrides_Laxatives.xlsm` workbook. It is designed to be weekly-ready,
but currently runs at a monthly grain.

## What this does
- Ingests SOV clickshare data and MSS sales data from the workbook
- Aggregates keyword traffic to ASIN-month
- Calibrates a traffic -> revenue mapping using available VC data
- Predicts revenue for all ASINs
- Converts revenue to units using MSS ASP
- Exports a monthly override CSV (all ASINs)
- Reports ranking and accuracy diagnostics

## Setup
1) Create and activate a Python environment
2) Install dependencies:
   - `pip install -r requirements.txt`

## Run (monthly pipeline)
```
python -m modeling.pipeline --workbook "Quest_Overrides_Laxatives.xlsm" --out-dir "out"
```

Optional inputs:
- `--source-map source_map.csv` (to tag ASINs as vc/modeled/third_party)
- `--start-date 2023-08-01`
- `--end-date 2024-09-01`
- `--skip-no-mss` (skip months not present in MSS)

## Output
- `out/overrides_monthly.xlsx` (tabs: overrides, brand_totals)
- `out/metrics.json`
- `out/predictions.csv`

## Data notes
- The model uses MSS average display price (ASP) to convert revenue to units.
- VC data calibrates scale but does not override ranking.
- All ASINs are included in the output.
