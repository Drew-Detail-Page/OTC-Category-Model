import pandas as pd
from openpyxl.chart import LineChart, Reference


def export_overrides(df: pd.DataFrame, out_path: str) -> None:
    # Expects columns: date, asin, brand, traffic, pred_revenue, pred_units
    overrides = df[
        [
            "date",
            "asin",
            "brand",
            "traffic",
            "pred_revenue",
            "pred_units",
            "asp_filled",
            "asp_source",
        ]
    ].copy()
    overrides = overrides.sort_values(["date", "asin"])

    brand_totals = (
        overrides.groupby(["date", "brand"], as_index=False)[
            ["traffic", "pred_revenue", "pred_units"]
        ]
        .sum()
        .sort_values(["date", "brand"])
    )
    category_totals = (
        overrides.groupby("date", as_index=False)[
            ["traffic", "pred_revenue", "pred_units"]
        ]
        .sum()
        .sort_values("date")
    )

    if out_path.lower().endswith(".xlsx"):
        with pd.ExcelWriter(out_path, engine="openpyxl") as writer:
            overrides.to_excel(writer, sheet_name="overrides", index=False)
            brand_totals.to_excel(writer, sheet_name="brand_totals", index=False)
            category_totals.to_excel(writer, sheet_name="category_totals", index=False)

            # Create a charts sheet with a trend chart
            workbook = writer.book
            charts_ws = workbook.create_sheet("charts")

            cat_ws = workbook["category_totals"]
            # Headers: date, traffic, pred_revenue, pred_units
            date_ref = Reference(cat_ws, min_col=1, min_row=2, max_row=cat_ws.max_row)
            units_ref = Reference(cat_ws, min_col=4, min_row=1, max_row=cat_ws.max_row)
            traffic_ref = Reference(cat_ws, min_col=2, min_row=1, max_row=cat_ws.max_row)

            chart = LineChart()
            chart.title = "Category Trend: Units vs Keyword Traffic"
            chart.y_axis.title = "Predicted Units"
            chart.x_axis.title = "Month"

            chart.add_data(units_ref, titles_from_data=True)
            chart.set_categories(date_ref)

            # Secondary axis for traffic
            traffic_chart = LineChart()
            traffic_chart.add_data(traffic_ref, titles_from_data=True)
            traffic_chart.y_axis.axId = 200
            traffic_chart.y_axis.title = "Keyword Traffic"
            traffic_chart.y_axis.crosses = "max"
            traffic_chart.y_axis.majorGridlines = None

            chart += traffic_chart

            charts_ws.add_chart(chart, "A1")
    else:
        overrides.to_csv(out_path, index=False)
