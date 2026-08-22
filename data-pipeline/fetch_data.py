"""
fetch_data.py
For each bus stop in bus_stops.csv, calls TWO FortyGuard endpoints:
  1. Environmental Parameters (single point) -> apparent temp, wet-bulb temp,
     solar radiation
  2. Heatmap (small polygon box around the point) -> surface/land temperature
     (mean of the returned tiles)
Writes the combined result to output/results.json.

Robustness features (same as before):
- Saves progress after EVERY stop.
- Skips a stop (instead of crashing) if either call times out, logs it to
  output/failed_stops.json for retry later.
- Resumes from output/results.json on re-run, skipping stops already done.

NOTE: this now makes 2 API calls + 2 polling loops per stop, so a full run
of 29 stops will take roughly twice as long as before.
"""

import os
import time
import csv
import json
from pathlib import Path

import requests
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.environ["FORTYGUARD_API_KEY"]
BASE_URL = "https://api.fortyguard.com"
ENV_PARAMS_ENDPOINT = f"{BASE_URL}/v1/env_params"
HEATMAP_ENDPOINT = f"{BASE_URL}/v1/heatmap"
STATUS_ENDPOINT = f"{BASE_URL}/v1/status"

HEADERS = {"api-key": API_KEY}

INPUT_CSV = Path(__file__).parent / "bus_stops.csv"
OUTPUT_JSON = Path(__file__).parent / "output" / "results.json"
FAILED_JSON = Path(__file__).parent / "output" / "failed_stops.json"

QUERY_DATE = "2026-07-15"
QUERY_TIME = "14:00"

POLL_INTERVAL_SECONDS = 5
MAX_POLL_ATTEMPTS = 24

BOX_SIZE = 0.003

TEST_MODE_LIMIT = None


def read_bus_stops(csv_path: Path) -> list[dict]:
    with open(csv_path, newline="") as f:
        rows = list(csv.DictReader(f))
    return [r for r in rows if r.get("latitude", "").strip() and r.get("longitude", "").strip()]


def load_existing_results() -> dict:
    if not OUTPUT_JSON.exists():
        return {}
    with open(OUTPUT_JSON) as f:
        existing = json.load(f)
    return {r["point_id"]: r for r in existing}


def save_results(results_by_id: dict):
    OUTPUT_JSON.parent.mkdir(exist_ok=True)
    with open(OUTPUT_JSON, "w") as f:
        json.dump(list(results_by_id.values()), f, indent=2)


def save_failed(failed_list: list):
    FAILED_JSON.parent.mkdir(exist_ok=True)
    with open(FAILED_JSON, "w") as f:
        json.dump(failed_list, f, indent=2)


def poll_until_done(activity_id: str) -> dict:
    time.sleep(2)
    for attempt in range(MAX_POLL_ATTEMPTS):
        resp = requests.get(f"{STATUS_ENDPOINT}/{activity_id}", headers=HEADERS)

        if resp.status_code == 404:
            print(f"    poll {attempt + 1}/{MAX_POLL_ATTEMPTS}: not found yet, retrying...")
            time.sleep(POLL_INTERVAL_SECONDS)
            continue

        if resp.status_code in (502, 503, 504):
            print(f"    poll {attempt + 1}/{MAX_POLL_ATTEMPTS}: server error {resp.status_code}, retrying...")
            time.sleep(POLL_INTERVAL_SECONDS)
            continue

        if not resp.ok:
            print("    ERROR RESPONSE BODY:", resp.text)
        resp.raise_for_status()
        data = resp.json()

        status = data.get("data", {}).get("status")
        print(f"    poll {attempt + 1}/{MAX_POLL_ATTEMPTS}: status = {status}")
        if status == "Completed":
            return data["data"]["result"]
        elif status == "Failed":
            raise RuntimeError(f"Request failed for activity_id={activity_id}: {data}")

        time.sleep(POLL_INTERVAL_SECONDS)

    raise TimeoutError(f"Polling timed out for activity_id={activity_id}")

def fetch_environmental_params(lat: float, lon: float) -> dict:
    payload = {
        "latitude": lat,
        "longitude": lon,
        "temperature": 40.0,
        "date_time": {
            "start_date": QUERY_DATE,
            "start_time": QUERY_TIME,
            "filter_type": 1,
        },
    }
    resp = requests.post(ENV_PARAMS_ENDPOINT, headers=HEADERS, json=payload)
    if not resp.ok:
        print("  ERROR RESPONSE BODY:", resp.text)
    resp.raise_for_status()
    activity_id = resp.json()["data"]["activity_id"]
    result = poll_until_done(activity_id)
    return result["locations"][0]


def build_polygon(lat: float, lon: float) -> dict:
    return {
        "type": "FeatureCollection",
        "features": [
            {
                "type": "Feature",
                "properties": {},
                "geometry": {
                    "type": "Polygon",
                    "coordinates": [[
                        [lon - BOX_SIZE, lat - BOX_SIZE],
                        [lon + BOX_SIZE, lat - BOX_SIZE],
                        [lon + BOX_SIZE, lat + BOX_SIZE],
                        [lon - BOX_SIZE, lat + BOX_SIZE],
                        [lon - BOX_SIZE, lat - BOX_SIZE],
                    ]]
                }
            }
        ]
    }


def fetch_surface_temp(lat: float, lon: float) -> float:
    payload = {
        "polygon_aoi": build_polygon(lat, lon),
        "date_time": {
            "start_date": QUERY_DATE,
            "start_time": QUERY_TIME,
            "filter_type": 1,
        },
        "granularity": 60,
    }
    resp = requests.post(HEATMAP_ENDPOINT, headers=HEADERS, json=payload)
    if not resp.ok:
        print("  ERROR RESPONSE BODY:", resp.text)
    resp.raise_for_status()
    activity_id = resp.json()["data"]["activity_id"]
    result = poll_until_done(activity_id)
    n_cells = result.get("stats_data", {}).get("n_cells")
    if n_cells == 0:
        print("  No heatmap data available for this location (n_cells=0), leaving surface temp blank.")
        return None
    try:
        return result["stats_data"]["temperature_stats"]["mean"]
    except KeyError:
        print("  UNEXPECTED HEATMAP RESULT STRUCTURE:")
        print(json.dumps(result, indent=2))
        raise


def main():
    stops = read_bus_stops(INPUT_CSV)
    if TEST_MODE_LIMIT:
        stops = stops[:TEST_MODE_LIMIT]
        print(f"TEST MODE: only processing the first {TEST_MODE_LIMIT} stop(s)")

    results_by_id = load_existing_results()
    failed_stops = []

    already_done = len(results_by_id)
    if already_done:
        print(f"Resuming: {already_done} stop(s) already completed, skipping those.")

    for stop in stops:
        point_id = stop["point_id"]

        existing = results_by_id.get(point_id)
        if existing is not None and existing.get("surface_temp_c") is not None:
            continue  # already done with real surface temp data, skip

        lat = float(stop["latitude"])
        lon = float(stop["longitude"])

        if existing is not None:
            print(f"Retrying point {point_id} ({stop['stop_name']}) — surface temp was blank last time...")
        else:
            print(f"Fetching data for point {point_id} ({stop['stop_name']})...")

        try:
            print("  -> Environmental Parameters")
            location_data = fetch_environmental_params(lat, lon)

            print("  -> Heatmap (surface temperature)")
            surface_temp = fetch_surface_temp(lat, lon)
        except (TimeoutError, RuntimeError) as e:
            print(f"  SKIPPING point {point_id}: {e}")
            failed_stops.append({"point_id": point_id, "stop_name": stop["stop_name"], "error": str(e)})
            save_failed(failed_stops)
            continue

        params = location_data.get("parameters", {})

        def first(values):
            return values[0] if values else None

        stop["surface_temp_c"] = round(surface_temp, 2) if surface_temp is not None else None
        stop["apparent_temperature"] = first(params.get("apparent_temperature_celsius", []))
        stop["wet_bulb_temperature"] = first(params.get("wet_bulb_temperature_celsius", []))
        stop["solar_radiation"] = location_data.get("solar_irradiance", {}).get("clear_sky", {}).get("ghi")
        stop["timestamp_api_pull"] = f"{QUERY_DATE}T{QUERY_TIME}"

        results_by_id[point_id] = stop
        save_results(results_by_id)
        print(f"  Saved point {point_id}. Total completed so far: {len(results_by_id)}")

    print(f"\nDone. {len(results_by_id)} stop(s) saved to {OUTPUT_JSON}")
    if failed_stops:
        print(f"{len(failed_stops)} stop(s) failed/timed out, see {FAILED_JSON}. Re-run this script to retry them.")


if __name__ == "__main__":
    main()