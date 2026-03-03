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
        cal = calibration["monthly"].get(date)
        if cal is None:
            cal = calibration["pooled"]
        if cal is None:
            return np.nan
        x = np.log(row["traffic"] + traffic_floor)
        return np.exp(cal.alpha + cal.beta * x)

    df["pred_revenue"] = df.apply(_predict_row, axis=1)
    return df
