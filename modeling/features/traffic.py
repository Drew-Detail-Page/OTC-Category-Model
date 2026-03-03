import pandas as pd


def aggregate_traffic(sov: pd.DataFrame) -> pd.DataFrame:
    traffic = (
        sov.groupby(["date", "asin", "brand"], as_index=False)["asin_keyword_traffic"]
        .sum()
        .rename(columns={"asin_keyword_traffic": "traffic"})
    )
    traffic["traffic_share"] = traffic["traffic"] / traffic.groupby("date")[
        "traffic"
    ].transform("sum")
    return traffic
