"""
train_model.py
Reads output/results.json (produced by fetch_data.py), builds a simple
linear regression relating tree cover / shade status to temperature,
and prints the slope + intercept so they can be copied into the
Next.js predictor route (dashboard/app/api/predict/route.ts).

TODO: once results.json has real fields, adjust the column names below
to match (e.g. "wet_bulb_temp", "tree_cover_pct", etc.)
"""

import json
from pathlib import Path

import pandas as pd
from sklearn.linear_model import LinearRegression
import joblib

RESULTS_JSON = Path(__file__).parent / "output" / "results.json"
MODEL_OUT = Path(__file__).parent / "output" / "model.joblib"


def main():
    with open(RESULTS_JSON) as f:
        results = json.load(f)

    df = pd.json_normalize(results)
    print("Columns available:", list(df.columns))

    # TODO: replace with real column names once confirmed
    X = df[["tree_cover_pct"]]
    y = df["environmental_data.apparent_temperature"]

    model = LinearRegression()
    model.fit(X, y)

    print(f"slope: {model.coef_[0]}")
    print(f"intercept: {model.intercept_}")

    joblib.dump(model, MODEL_OUT)
    print(f"Model saved to {MODEL_OUT}")


if __name__ == "__main__":
    main()
