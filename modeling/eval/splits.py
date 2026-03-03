import pandas as pd


def time_split(df: pd.DataFrame, cutoff_date: str) -> tuple[pd.DataFrame, pd.DataFrame]:
    cutoff = pd.to_datetime(cutoff_date)
    train = df[df["date"] < cutoff].copy()
    test = df[df["date"] >= cutoff].copy()
    return train, test


def holdout_skus(df: pd.DataFrame, frac: float, seed: int = 42) -> tuple[pd.DataFrame, pd.DataFrame]:
    asins = df["asin"].dropna().unique()
    holdout = pd.Series(asins).sample(frac=frac, random_state=seed).tolist()
    test = df[df["asin"].isin(holdout)].copy()
    train = df[~df["asin"].isin(holdout)].copy()
    return train, test
