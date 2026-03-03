import pandas as pd


def apply_asp_fallback(df: pd.DataFrame) -> pd.DataFrame:
    # Expect columns: asp, brand, date
    df = df.copy()
    df["asp_filled"] = df["asp"]
    df["asp_source"] = "asin"

    # Brand-month median
    brand_median = df.groupby(["brand", "date"])["asp"].transform("median")
    mask = df["asp_filled"].isna() & brand_median.notna()
    df.loc[mask, "asp_filled"] = brand_median[mask]
    df.loc[mask, "asp_source"] = "brand_month"

    # Brand overall median
    brand_overall = df.groupby("brand")["asp"].transform("median")
    mask = df["asp_filled"].isna() & brand_overall.notna()
    df.loc[mask, "asp_filled"] = brand_overall[mask]
    df.loc[mask, "asp_source"] = "brand_overall"

    # Category-month median
    category_median = df.groupby("date")["asp"].transform("median")
    mask = df["asp_filled"].isna() & category_median.notna()
    df.loc[mask, "asp_filled"] = category_median[mask]
    df.loc[mask, "asp_source"] = "category_month"

    # Category overall median
    category_overall = df["asp"].median()
    mask = df["asp_filled"].isna() & pd.notna(category_overall)
    df.loc[mask, "asp_filled"] = category_overall
    df.loc[mask, "asp_source"] = "category_overall"

    return df
