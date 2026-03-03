import pandas as pd


def build_model_table(traffic: pd.DataFrame, mss: pd.DataFrame) -> pd.DataFrame:
    mss_subset = mss[
        [
            "date",
            "asin",
            "brand",
            "market",
            "sales revenue",
            "sales units",
            "average display price",
        ]
    ].copy()
    mss_subset = mss_subset.rename(
        columns={
            "sales revenue": "sales_revenue",
            "sales units": "sales_units",
            "average display price": "asp",
        }
    )

    # MSS can contain duplicate ASIN-date rows; aggregate to a single row
    mss_subset = (
        mss_subset.groupby(["date", "asin", "brand"], as_index=False)
        .agg(
            {
                "market": "first",
                "sales_revenue": "sum",
                "sales_units": "sum",
                "asp": "median",
            }
        )
        .copy()
    )

    df = traffic.merge(
        mss_subset, on=["date", "asin", "brand"], how="left", validate="m:1"
    )
    return df
