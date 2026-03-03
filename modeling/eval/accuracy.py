import numpy as np
import pandas as pd


def wape(actual: pd.Series, pred: pd.Series) -> float | None:
    mask = actual.notna() & pred.notna()
    if mask.sum() == 0:
        return None
    denom = actual[mask].sum()
    if denom <= 0:
        return None
    return float((actual[mask] - pred[mask]).abs().sum() / denom)


def brand_wape(df: pd.DataFrame) -> dict:
    # Expects columns: date, brand, sales_revenue, pred_revenue
    metrics = {}
    for (date, brand), g in df.groupby(["date", "brand"]):
        v = wape(g["sales_revenue"], g["pred_revenue"])
        if v is not None:
            metrics[f"{date.date()}|{brand}"] = v
    return metrics


def category_total_error(df: pd.DataFrame) -> dict:
    metrics = {}
    for date, g in df.groupby("date"):
        actual = g["sales_revenue"].sum(skipna=True)
        pred = g["pred_revenue"].sum(skipna=True)
        if actual > 0:
            metrics[str(date.date())] = float((pred - actual) / actual)
    return metrics
