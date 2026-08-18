"""
fetch_data.py
Reads bus_stops.csv, calls the FortyGuard Environmental Parameters endpoint
for each stop (submit -> poll Check Status -> get result), and writes
output/results.json for the dashboard to consume.

NOTE: Endpoint path, request payload, and response shape below are
PLACEHOLDERS. Confirm the real values from the FortyGuard API docs
(https://docs-api.fortyguard.com/docs) and the Participant Handbook,
then update the constants and the two functions marked TODO.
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
BASE_URL = "https://api.fortyguard.com"  # TODO: confirm real base URL
ENV_PARAMS_ENDPOINT = f"{BASE_URL}/v1/environmental-parameters"  # TODO: confirm exact path
STATUS_ENDPOINT = f"{BASE_URL}/v1/status"  # TODO: confirm exact path

HEADERS = {"api-key": API_KEY}

INPUT_CSV = Path(__file__).parent / "bus_stops.csv"
OUTPUT_JSON = Path(__file__).parent / "output" / "results.json"

POLL_INTERVAL_SECONDS = 3
MAX_POLL_ATTEMPTS = 20


def read_bus_stops(csv_path: Path) -> list[dict]:
    with open(csv_path, newline="") as f:
        return list(csv.DictReader(f))


def submit_environmental_request(lat: float, lon: float) -> str:
    """
    TODO: confirm request body shape once docs are checked.
    Returns an activity_id (or equivalent) used for polling.
    """
    payload = {
        "latitude": lat,
        "longitude": lon,
        # "date": "2026-08-18",  # TODO: confirm if a date/date-range is required
    }
    resp = requests.post(ENV_PARAMS_ENDPOINT, headers=HEADERS, json=payload)
    resp.raise_for_status()
    data = resp.json()
    return data["activity_id"]  # TODO: confirm actual key name in response


def poll_until_done(activity_id: str) -> dict:
    """
    TODO: confirm status field name/values (e.g. "processing" / "completed")
    and where the final result data lives in the response.
    """
    for _ in range(MAX_POLL_ATTEMPTS):
        resp = requests.get(STATUS_ENDPOINT, headers=HEADERS, params={"activity_id": activity_id})
        resp.raise_for_status()
        data = resp.json()

        status = data.get("status")  # TODO: confirm field name
        if status == "completed":  # TODO: confirm value
            return data["result"]  # TODO: confirm field name
        elif status == "failed":
            raise RuntimeError(f"Request failed for activity_id={activity_id}: {data}")

        time.sleep(POLL_INTERVAL_SECONDS)

    raise TimeoutError(f"Polling timed out for activity_id={activity_id}")


def main():
    stops = read_bus_stops(INPUT_CSV)
    results = []

    for stop in stops:
        lat = float(stop["latitude"])
        lon = float(stop["longitude"])

        print(f"Fetching data for {stop['stop_id']} ({stop['stop_name']})...")
        activity_id = submit_environmental_request(lat, lon)
        env_data = poll_until_done(activity_id)

        results.append({
            **stop,
            "environmental_data": env_data,
        })

    OUTPUT_JSON.parent.mkdir(exist_ok=True)
    with open(OUTPUT_JSON, "w") as f:
        json.dump(results, f, indent=2)

    print(f"Saved {len(results)} results to {OUTPUT_JSON}")


if __name__ == "__main__":
    main()
