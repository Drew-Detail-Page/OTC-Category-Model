from dataclasses import dataclass


@dataclass
class ModelConfig:
    # Column names expected in the workbook
    sov_sheet: str = "SOV"
    mss_sheet: str = "MSS"

    # Core column mappings
    sov_cols = {
        "year": "year",
        "month": "month",
        "asin": "asin",
        "brand": "brand",
        "asin_keyword_traffic": "asin_keyword_traffic",
    }

    mss_cols = {
        "asin": "asin",
        "begin": "begin",
        "brand": "brand",
        "market": "market",
        "sales_revenue": "sales revenue",
        "sales_units": "sales units",
        "asp": "average display price",
    }

    # Calibration settings
    min_calibration_rows: int = 30
    pooled_min_rows: int = 200
    traffic_floor: float = 1.0

    # Date bounds
    start_date: str = "2023-08-01"
    end_date: str | None = None

    # ASP fallback
    asp_fallback: tuple = ("asin", "brand", "category")
