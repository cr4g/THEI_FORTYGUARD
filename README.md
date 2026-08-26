# Transit Heat Equity Index (THEI)

**FortyGuard Hackathon '26 — Track 7 (Data Analysis & Correlation)**
City focus: Phoenix, AZ — 29 public transit bus stops (shaded vs. unshaded)

Built by Achilles Craig Noel Dematera and Arooj Fatima.

## The problem

A single citywide temperature reading hides real local differences. Some
bus stops sit under tree canopy or a shelter; others are bare asphalt with
no shade at all. Riders waiting at unshaded stops experience meaningfully
different heat exposure than riders a few blocks away — but that
difference doesn't show up in a city-level weather report.

## What we built

We selected 29 real Phoenix bus stops — a mix of downtown, industrial,
and residential areas, roughly half shaded (tree canopy or structural)
and half fully unshaded — and pulled real environmental data for each one
from FortyGuard's API. We then measured whether shade coverage actually
correlates with lower heat exposure, and built a small dashboard around
the result.

**FortyGuard endpoints used:**
- **Environmental Parameters** (`/v1/env_params`) — apparent temperature,
  wet-bulb temperature, relative humidity, solar irradiance, per stop.
- **Heatmap** (`/v1/heatmap`) — surface temperature, sampled as a small
  polygon area around each stop.

**Measured result:** Wet-bulb temperature — the metric most directly tied
to heat-health risk — showed a statistically significant negative
correlation with shade coverage: **r = -0.43, p = 0.02** across our
29-stop sample. Apparent temperature and surface temperature also varied
across stops but did not reach statistical significance at this sample
size; we report all three, but treat wet-bulb temperature as our primary
finding.

## The dashboard

Live sections, in order:

1. **Map** — all 29 stops plotted on Phoenix, color-coded by wet-bulb
   temperature (red = hottest, green = coolest).
2. **Analytics** — a scatter plot of shade coverage vs. wet-bulb
   temperature, with the correlation stats shown alongside.
3. **Predictor** — a simple regression tool: pick a shade coverage
   percentage, get the model's predicted wet-bulb temperature. Built from
   a linear regression fit on our 29 stops (slope -0.00238, intercept
   24.42883).
4. **Cost of Cooling** — translates the measured effect into a real-world
   number: an estimated $/°C cost of adding shelters, using Phoenix's
   own reported shelter cost ($10,000 in 2019, inflation-adjusted to
   ~$12,920 in 2026), plus a rough total to shade every currently
   unshaded stop in our sample. We say plainly where this estimate is
   weak: it's based on a small sample, and shelters have benefits (UV
   protection, rain cover, seating) this number doesn't capture.
5. **Priority table** — all 29 stops ranked by need, combining heat and
   shade into a single score, so a city planner can see at a glance
   which stops to prioritize first.

## Honest limitations

- **29 stops is a small sample.** A larger study across more stops and
  more times of day/year would sharpen these estimates.
- **All 29 stops were queried at the same date/time** (2026-07-15,
  14:00), so differences reflect local conditions on one afternoon, not
  variation across seasons or times of day.
- **Shade was classified visually** (satellite/Street View), not from an
  automated canopy-detection pipeline.
- **Surface temperature had very little spread** in our sample (~40.15°C
  to 40.89°C) and did not show a significant correlation with shade —
  likely because the sampled area around each stop was large enough to
  average out sharp local contrasts.

## Architecture

Python does the data collection and modeling, once. Next.js is the
entire live product. Python never runs at request time in production —
it produces a static JSON snapshot that the dashboard reads.

```
thei-project/
├── data-pipeline/              # Python — run once (or a few times while testing)
│   ├── .env                    # FORTYGUARD_API_KEY (never committed)
│   ├── .env.example
│   ├── requirements.txt
│   ├── bus_stops.csv           # 29 stops: name, lat/long, shade status, area category
│   ├── fetch_data.py           # Calls FortyGuard (env_params + heatmap), writes results.json
│   ├── train_model.py          # Linear regression: shade % -> wet-bulb temp
│   └── output/
│       ├── results.json        # Final dataset -> copied into dashboard/public/data.json
│       ├── model.joblib        # Trained model
│       └── failed_stops.json   # Any stops that timed out during collection (for retry)
│
└── dashboard/                   # Next.js — the entire visible product
    ├── app/
    │   ├── page.tsx                     # Main page: nav, hero, all sections, footer
    │   ├── globals.css                  # Color palette (light/dark theme variables)
    │   ├── api/predict/route.ts         # Live predictor endpoint (plain JS formula)
    │   └── components/
    │       ├── Hero.tsx                 # Video hero banner
    │       ├── ThemeToggle.tsx          # Light/dark mode switch
    │       ├── StatCard.tsx             # Hoverable stat cards (hero stats row)
    │       ├── MapView.tsx / MapViewWrapper.tsx   # Bus stop map (Leaflet)
    │       ├── AnalyticsChart.tsx       # Shade vs. wet-bulb scatter plot
    │       ├── HeatPredictor.tsx        # Interactive shade % -> predicted temp
    │       ├── CostCallout.tsx          # $/°C cost breakdown
    │       ├── PolicySimulator.tsx      # Ranked priority table
    │       └── Footer.tsx               # Credits + references
    └── public/
        ├── data.json            # Copy of results.json, read directly by the frontend
        └── hero-video.mp4       # Hero background video
```

## Data flow

1. `bus_stops.csv` holds the 29 selected stops (name, coordinates, shade
   status, area category, shade coverage %).
2. `fetch_data.py` reads the CSV, calls FortyGuard's Environmental
   Parameters and Heatmap endpoints per stop (submit → poll status →
   collect result), and writes `output/results.json`. It saves progress
   after every stop and skips stops that already succeeded, so an
   interrupted run can resume without starting over.
3. `train_model.py` reads `results.json` and fits a linear regression
   (shade % → wet-bulb temperature), printing the slope and intercept.
4. `results.json` is copied to `dashboard/public/data.json`.
5. The dashboard's map, chart, cost callout, and priority table all read
   `data.json` directly — no live API calls in production.
6. The predictor (`api/predict/route.ts`) hardcodes the slope + intercept
   from step 3 as a plain JavaScript formula — no Python needed at
   request time.

## Running it locally

**Data pipeline (optional — a results.json is already included):**
```bash
cd data-pipeline
pip install -r requirements.txt
# add your FortyGuard API key to .env (copy from .env.example)
python fetch_data.py
python train_model.py
```

**Dashboard:**
```bash
cd dashboard
npm install
npm run dev
# open http://localhost:3000
```

## AI disclosure

Claude (Anthropic) was used throughout development for code scaffolding,
debugging support, data pipeline structure, and UI implementation, per
the hackathon's disclosure guidelines.

## References

- [KJZZ (2019) — Phoenix bus shelter cost](https://www.kjzz.org/2019-02-06/content-758205-qaz-when-does-phoenix-decide-replace-bus-stops)
- [Next City — Shade Phoenix plan](https://nextcity.org/urbanist-news/phoenix-new-shade-plan-bus-shelters-trees-extreme-heat)
- [Smart Cities Dive — Shade Phoenix coverage](https://www.smartcitiesdive.com/news/phoenix-shade-plan-built-tree-canopy-extreme-heat/736789/)
- [AZFamily (2024) — new shade structures at Phoenix bus stops](https://www.azfamily.com/2024/07/11/city-phoenix-adds-new-shade-structures-bus-stops/)
- [U.S. Bureau of Labor Statistics — CPI inflation calculator](https://www.bls.gov/data/inflation_calculator.htm)
