# Transit Heat Equity Index (THEI)

FortyGuard Hackathon '26 — Track 7 (Data Analysis & Correlation)
City focus: Phoenix, AZ — 25 public transit bus stops (shaded vs unshaded)

## Architecture

Python does the data work in the background. Next.js is the entire
presentable front end. Python never runs live in production — it just
produces a JSON snapshot that the dashboard reads.

```
thei-project/
├── data-pipeline/          # Python — runs once (or a few times while testing)
│   ├── .env                # FORTYGUARD_API_KEY (never commit this)
│   ├── .env.example
│   ├── requirements.txt
│   ├── bus_stops.csv       # Arooj fills this in: 25 stops, lat/long, shade status
│   ├── fetch_data.py       # Calls FortyGuard API (submit -> poll -> collect)
│   ├── train_model.py      # Simple linear regression on the collected data
│   └── output/
│       ├── results.json    # Final data -> copy into dashboard/public/data.json
│       └── model.joblib    # Trained model (slope/intercept go into the JS predictor)
│
└── dashboard/               # Next.js — the entire visible product
    ├── app/
    │   ├── page.tsx                  # Main dashboard page
    │   ├── api/predict/route.ts      # Live predictor (plain JS formula, no Python server)
    │   └── components/
    │       ├── MapView.tsx           # Tab 1 — color-coded bus stop pins
    │       ├── AnalyticsChart.tsx    # Tab 2 — scatter plot / correlation
    │       └── PolicySimulator.tsx   # Tab 3 — ranked priority table
    └── public/
        └── data.json        # Copy of results.json, read directly by the frontend
```

## Data flow

1. Arooj fills in `bus_stops.csv` (25 rows).
2. `fetch_data.py` reads the CSV, calls FortyGuard's Environmental
   Parameters endpoint per stop (POST -> get activity_id -> poll
   Check Status -> GET until done), writes `output/results.json`.
3. `train_model.py` reads `results.json`, fits a linear regression,
   prints slope + intercept.
4. Copy `results.json` -> `dashboard/public/data.json`.
5. Next.js pages/components read `data.json` directly — no live
   Python server needed for the map or charts.
6. The live predictor (`api/predict/route.ts`) just hardcodes the
   slope + intercept from step 3 in plain JavaScript — no need to run
   Python at request time.

## Still to confirm (before running fetch_data.py for real)

- Exact base URL + path for the Environmental Parameters endpoint
- Exact request payload (lat/long only? date required?)
- Exact response shape from Check Status (status field name/values,
  where the final result data lives)
- Field names for temperature values (wet-bulb, apparent temp, solar
  radiation) so train_model.py can reference them correctly

Check the live docs (https://docs-api.fortyguard.com/docs) and the
Participant Handbook once API access is confirmed working.
