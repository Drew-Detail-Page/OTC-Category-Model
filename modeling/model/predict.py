import numpy as np
import pandas as pd
from .calibrate import CalibrationResult


def predict_revenue(
    df: pd.DataFrame,
    calibration: dict,
    traffic_floor: float,
) -> pd.DataFrame:
    df = df.copy()

    def _predict_row(row):
        date = pd.Timestamp(row["date"])
        cal_month = calibration["monthly"].get(date)
        cal_pooled = calibration.get("pooled")
        cal = cal_month or cal_pooled
        if cal is None:
            return np.nan
        x = np.log(row["traffic"] + traffic_floor)
        y = np.exp(cal.alpha + cal.beta * x)
        # Guard: if monthly calibration yields non-positive or tiny values, fall back to pooled.
        if cal_month and cal_pooled:
            pooled_y = np.exp(cal_pooled.alpha + cal_pooled.beta * x)
            if not np.isfinite(y) or y <= 0 or y < pooled_y * 0.2:
                y = pooled_y
        return y

    df["pred_revenue"] = df.apply(_predict_row, axis=1)
    return df
