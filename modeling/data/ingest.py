from pathlib import Path

import pandas as pd
from .normalize import excel_serial_to_date


def read_sov(workbook_path: str, sheet_name: str) -> pd.DataFrame:
    df = pd.read_excel(workbook_path, sheet_name=sheet_name)
    df = df.rename(columns={c: c.strip() for c in df.columns})

    required = ["year", "month", "asin", "brand", "asin_keyword_traffic"]
    missing = [c for c in required if c not in df.columns]
    if missing:
        raise ValueError(f"SOV sheet missing columns: {missing}")

    df["date"] = pd.to_datetime(
        dict(year=df["year"], month=df["month"], day=1), errors="coerce"
    )
    return df


def read_sov_file(path: str) -> pd.DataFrame:
    ext = Path(path).suffix.lower()
    if ext in {".xlsx", ".xlsm", ".xls"}:
        df = pd.read_excel(path)
    else:
        df = pd.read_csv(path)

    df = df.rename(columns={c: c.strip() for c in df.columns})

    required = ["year", "month", "asin", "brand", "asin_keyword_traffic"]
    missing = [c for c in required if c not in df.columns]
    if missing:
        raise ValueError(f"SOV file missing columns: {missing}")

    df["date"] = pd.to_datetime(
        dict(year=df["year"], month=df["month"], day=1), errors="coerce"
    )
    return df


def read_mss(workbook_path: str, sheet_name: str) -> pd.DataFrame:
    df = pd.read_excel(workbook_path, sheet_name=sheet_name)
    df = df.rename(columns={c: c.strip() for c in df.columns})

    required = [
        "asin",
        "begin",
        "brand",
        "market",
        "sales revenue",
        "sales units",
        "average display price",
    ]
    missing = [c for c in required if c not in df.columns]
    if missing:
        raise ValueError(f"MSS sheet missing columns: {missing}")

    df["date"] = excel_serial_to_date(df["begin"])
    return df


def read_mss_file(path: str) -> pd.DataFrame:
    ext = Path(path).suffix.lower()
    if ext in {".xlsx", ".xlsm", ".xls"}:
        df = pd.read_excel(path)
    else:
        df = pd.read_csv(path)

    df = df.rename(columns={c: c.strip() for c in df.columns})

    required = [
        "asin",
        "begin",
        "brand",
        "market",
        "sales revenue",
        "sales units",
        "average display price",
    ]
    missing = [c for c in required if c not in df.columns]
    if missing:
        raise ValueError(f"MSS file missing columns: {missing}")

    df["date"] = excel_serial_to_date(df["begin"])
    return df


def read_source_map(path: str | None) -> pd.DataFrame | None:
    if not path:
        return None

    ext = Path(path).suffix.lower()
    if ext in {".xlsx", ".xlsm", ".xls"}:
        df = pd.read_excel(path)
    else:
        try:
            df = pd.read_csv(path)
        except UnicodeDecodeError:
            df = pd.read_csv(path, encoding="latin1")

    def normalize_col(name: str) -> str:
        return (
            name.strip()
            .lower()
            .replace(" ", "_")
            .replace("-", "_")
            .replace("/", "_")
        )

    col_map = {normalize_col(c): c for c in df.columns}
    asin_col = col_map.get("asin") or col_map.get("asin_id") or col_map.get("asinid")
    source_col = (
        col_map.get("source_type")
        or col_map.get("sourcetype")
        or col_map.get("source")
        or col_map.get("source_category")
    )

    if not asin_col:
        raise ValueError("source_map missing column: asin")

    df = df.rename(columns={asin_col: "asin"})
    if source_col:
        df = df.rename(columns={source_col: "source_type"})
    else:
        df["source_type"] = "vc"

    required = ["asin", "source_type"]
    missing = [c for c in required if c not in df.columns]
    if missing:
        raise ValueError(f"source_map missing columns: {missing}")
    return df


def read_vc_overrides(path: str | None) -> pd.DataFrame | None:
    if not path:
        return None

    ext = Path(path).suffix.lower()
    if ext in {".xlsx", ".xlsm", ".xls"}:
        df = pd.read_excel(path)
    else:
        try:
            df = pd.read_csv(path)
        except UnicodeDecodeError:
            df = pd.read_csv(path, encoding="latin1")

    def normalize_col(name: str) -> str:
        return (
            name.strip()
            .lower()
            .replace(" ", "_")
            .replace("-", "_")
            .replace("/", "_")
        )

    col_map = {normalize_col(c): c for c in df.columns}
    asin_col = col_map.get("asin") or col_map.get("asin_id") or col_map.get("asinid")
    date_col = col_map.get("date") or col_map.get("month") or col_map.get("begin")
    revenue_col = (
        col_map.get("revenue")
        or col_map.get("sales_revenue")
        or col_map.get("sales")
    )
    units_col = (
        col_map.get("units")
        or col_map.get("sales_units")
        or col_map.get("quantity")
    )

    missing = []
    if not asin_col:
        missing.append("asin")
    if not date_col:
        missing.append("date")
    if not revenue_col:
        missing.append("revenue")
    if not units_col:
        missing.append("units")
    if missing:
        raise ValueError(f"vc overrides missing columns: {missing}")

    df = df.rename(
        columns={
            asin_col: "asin",
            date_col: "date",
            revenue_col: "vc_revenue",
            units_col: "vc_units",
        }
    )

    df["date"] = excel_serial_to_date(df["date"])
    return df[["asin", "date", "vc_revenue", "vc_units"]].copy()
