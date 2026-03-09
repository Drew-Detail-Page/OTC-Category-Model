from dataclasses import dataclass
import numpy as np
import pandas as pd


@dataclass
class CalibrationResult:
    alpha: float
    beta: float
    n: int


def _fit_log_linear(x: np.ndarray, y: np.ndarray) -> tuple[float, float]:
    # y = alpha + beta * x
    x = x.reshape(-1, 1)
    try:
        from sklearn.linear_model import LinearRegression

        lr = LinearRegression(fit_intercept=True)
        lr.fit(x, y)
        return float(lr.intercept_), float(lr.coef_[0])
    except Exception:
        # fallback to numpy polyfit
        beta, alpha = np.polyfit(x.flatten(), y, 1)
        return float(alpha), float(beta)


def calibrate_month(
    df: pd.DataFrame, traffic_floor: float, min_rows: int
) -> CalibrationResult | None:
    df = df.copy()
    df["sales_revenue"] = pd.to_numeric(df["sales_revenue"], errors="coerce")
    df["traffic"] = pd.to_numeric(df["traffic"], errors="coerce")
    df = df[(df["sales_revenue"] > 0) & (df["traffic"] >= 0)].copy()
    if df.shape[0] < min_rows:
        return None
    x = np.log(
        df["traffic"].fillna(0).to_numpy(dtype="float64") + traffic_floor
    )
    y = np.log(df["sales_revenue"].to_numpy(dtype="float64"))
    alpha, beta = _fit_log_linear(x, y)
    # Guard: enforce positive slope
    if beta <= 0:
        beta = 0.01
        alpha = float(y.mean() - beta * x.mean())
    return CalibrationResult(alpha=alpha, beta=beta, n=df.shape[0])


def calibrate_all_months(
    df: pd.DataFrame,
    traffic_floor: float,
    min_rows: int,
    pooled_min_rows: int,
    source_type_filter: str | None = "vc",
) -> dict:
    def _calibrate(data: pd.DataFrame) -> tuple[dict, CalibrationResult | None]:
        monthly_results: dict = {}
        for date, g in data.groupby("date"):
            g = g.dropna(subset=["sales_revenue", "traffic"])
            res = calibrate_month(g, traffic_floor, min_rows)
            if res:
                monthly_results[pd.Timestamp(date)] = res
        pooled = data.dropna(subset=["sales_revenue", "traffic"])
        pooled_res = None
        if pooled.shape[0] >= pooled_min_rows:
            pooled_res = calibrate_month(pooled, traffic_floor, min_rows)
        return monthly_results, pooled_res

    # Optional: prefer VC rows for calibration
    if source_type_filter and "source_type" in df.columns:
        df_cal = df[df["source_type"] == source_type_filter].copy()
        if df_cal.empty:
            df_cal = df.copy()
    else:
        df_cal = df.copy()

    results, pooled_res = _calibrate(df_cal)

    # If VC-only calibration is too sparse, fall back to all rows.
    if pooled_res is None and not results and df_cal is not df:
        results, pooled_res = _calibrate(df)

    return {"monthly": results, "pooled": pooled_res}
