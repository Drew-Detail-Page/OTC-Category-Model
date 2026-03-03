import pandas as pd
from pandas.api.types import is_datetime64_any_dtype, is_numeric_dtype


def excel_serial_to_date(series: pd.Series) -> pd.Series:
    """
    Convert an Excel serial date column to pandas datetime.
    If the column is already datetime-like, return it unchanged.
    """
    if is_datetime64_any_dtype(series):
        return pd.to_datetime(series, errors="coerce")
    if is_numeric_dtype(series):
        base = pd.Timestamp("1899-12-30")
        return base + pd.to_timedelta(series, unit="D")
    # Fallback: try to parse strings
    return pd.to_datetime(series, errors="coerce")
