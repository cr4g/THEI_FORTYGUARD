"""
fetch_heatmap.py
EXPERIMENTAL — testing the Create Heatmap endpoint to see if it exposes
surface/land temperature data that the Environmental Parameters endpoint
does not provide.

Unlike env_params (single lat/lon point), this endpoint takes a polygon
area (polygon_aoi). We build a small square box around each bus stop
coordinate to use as the polygon.

This only tests ONE stop first — check the raw output before deciding
whether to build this out for all 29 stops.
"""

import os
import time
import json
from pathlib import Path

import requests
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.environ["FORTYGUARD_API_KEY"]
BASE_URL = "https://api.fortyguard.com"
HEATMAP_ENDPOINT = f"{BASE_URL}/v1/heatmap"
STATUS_ENDPOINT = f"{BASE_URL}/v1/status"

HEADERS = {"api-key": API_KEY}

QUERY_DATE = "2026-07-15"
QUERY_TIME = "14:00"

POLL_INTERVAL_SECONDS = 5
MAX_POLL_ATTEMPTS = 24

# Test with point 1: Van Buren St & 1st Ave
TEST_LAT = 33.451337
TEST_LON = -112.075596

# Small box (~100m) around the point, since the endpoint needs a polygon,
# not a single coordinate. ~0.001 degrees is roughly 100m at this latitude.
BOX_SIZE = 0.001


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


def submit_heatmap_request(lat: float, lon: float) -> str:
    payload = {
        "polygon_aoi": build_polygon(lat, lon),
        "date_time": {
            "start_date": QUERY_DATE,
            "start_time": QUERY_TIME,
            "filter_type": 1,
        },
        "granularity": 100,
    }
    resp = requests.post(HEATMAP_ENDPOINT, headers=HEADERS, json=payload)
    if not resp.ok:
        print("ERROR RESPONSE BODY:", resp.text)
    resp.raise_for_status()
    data = resp.json()
    return data["data"]["activity_id"]


def poll_until_done(activity_id: str) -> dict:
    time.sleep(2)
    for attempt in range(MAX_POLL_ATTEMPTS):
        resp = requests.get(f"{STATUS_ENDPOINT}/{activity_id}", headers=HEADERS)
        if resp.status_code == 404:
            print(f"  poll attempt {attempt + 1}/{MAX_POLL_ATTEMPTS}: not found yet, retrying...")
            time.sleep(POLL_INTERVAL_SECONDS)
            continue
        if not resp.ok:
            print("ERROR RESPONSE BODY:", resp.text)
        resp.raise_for_status()
        data = resp.json()

        status = data.get("data", {}).get("status")
        print(f"  poll attempt {attempt + 1}/{MAX_POLL_ATTEMPTS}: status = {status}")
        if status == "Completed":
            return data["data"]["result"]
        elif status == "Failed":
            raise RuntimeError(f"Request failed: {data}")

        time.sleep(POLL_INTERVAL_SECONDS)

    raise TimeoutError(f"Polling timed out for activity_id={activity_id}")


def main():
    print(f"Testing Heatmap endpoint for point 1 (Van Buren St & 1st Ave)...")
    activity_id = submit_heatmap_request(TEST_LAT, TEST_LON)
    print(f"Submitted. activity_id = {activity_id}")

    result = poll_until_done(activity_id)

    print("\n=== FULL RAW HEATMAP RESULT ===")
    print(json.dumps(result, indent=2))
    print("=== END RAW RESULT ===\n")

    # Save it too, in case the output is long and scrolls off-screen
    out_path = Path(__file__).parent / "output" / "heatmap_test_result.json"
    out_path.parent.mkdir(exist_ok=True)
    with open(out_path, "w") as f:
        json.dump(result, f, indent=2)
    print(f"Also saved to {out_path}")


if __name__ == "__main__":
    main()