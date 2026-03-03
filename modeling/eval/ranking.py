import pandas as pd


def ranking_metrics(df: pd.DataFrame) -> dict:
    # Expects columns: date, traffic, pred_revenue
    try:
        from scipy.stats import spearmanr, kendalltau
    except Exception:
        return {}

    metrics = {}
    for date, g in df.groupby("date"):
        if g["traffic"].notna().sum() < 5:
            continue
        spearman = spearmanr(g["traffic"], g["pred_revenue"], nan_policy="omit").correlation
        kendall = kendalltau(g["traffic"], g["pred_revenue"], nan_policy="omit").correlation
        metrics[str(date.date())] = {
            "spearman": float(spearman) if spearman is not None else None,
            "kendall": float(kendall) if kendall is not None else None,
        }
    return metrics
