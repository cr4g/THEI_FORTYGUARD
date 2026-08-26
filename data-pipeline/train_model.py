"""
train_model.py
Reads output/results.json (produced by fetch_data.py) and fits a simple
linear regression: shade_coverage_pct -> wet_bulb_temperature.

Why wet-bulb temperature: of the three temperature metrics we collected
(surface temp, apparent temp, wet-bulb temp), only wet-bulb temperature
showed a statistically significant correlation with shade coverage in our
29-stop Phoenix sample (r=-0.43, p=0.02). Surface temp and apparent temp
had too little variation across our sample points to show a reliable
pattern, so they aren't used as the model's target — they're still shown
in the dashboard as supporting context.

Wet-bulb temperature is also the more meaningful metric for heat-safety
purposes: it accounts for humidity and is the standard measure used in
heat-stress and heat-illness research.

Prints the slope + intercept so they can be copied straight into the
Next.js predictor route (dashboard/app/api/predict/route.ts) as plain
numbers — no need to run Python at request time.
"""

import json
from pathlib import Path

import pandas as pd
from sklearn.linear_model import LinearRegression
from scipy.stats import pearsonr
import joblib

RESULTS_JSON = Path(__file__).parent / "output" / "results.json"
MODEL_OUT = Path(__file__).parent / "output" / "model.joblib"


def main():
    with open(RESULTS_JSON) as f:
        results = json.load(f)

    df = pd.DataFrame(results)
    df["shade_coverage_pct"] = df["shade_coverage_pct"].astype(float)

    X = df[["shade_coverage_pct"]]
    y = df["wet_bulb_temperature"]

    model = LinearRegression()
    model.fit(X, y)

    r, p = pearsonr(df["shade_coverage_pct"], y)
    r_squared = model.score(X, y)

    print(f"Rows used: {len(df)}")
    print(f"Correlation (shade% vs wet-bulb temp): r={r:.3f}, p={p:.3f}")
    print(f"R^2: {r_squared:.3f}")
    print()
    print(f"slope:     {model.coef_[0]:.5f}")
    print(f"intercept: {model.intercept_:.5f}")
    print()
    print("Sample predictions:")
    for pct in [0, 40, 75, 90]:
        pred = model.intercept_ + model.coef_[0] * pct
        print(f"  shade={pct:>3}% -> predicted wet-bulb temp = {pred:.2f}°C")

    joblib.dump(model, MODEL_OUT)
    print(f"\nModel saved to {MODEL_OUT}")
    print("\nCopy the slope and intercept above into dashboard/app/api/predict/route.ts")



if __name__ == "__main__":
    main()