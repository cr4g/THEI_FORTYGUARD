"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

type StopData = {
  point_id: string;
  stop_name: string;
  latitude: string;
  longitude: string;
  shade_status: string;
  area_category: string;
  shade_coverage_pct: string;
  wet_bulb_temperature: number;
  apparent_temperature: number;
  surface_temp_c: number;
};

function colorForTemp(temp: number, min: number, max: number): string {
  const ratio = (temp - min) / (max - min || 1);
  if (ratio > 0.66) return "#dc2626";
  if (ratio > 0.33) return "#f59e0b";
  return "#16a34a";
}

export default function MapView() {
  const [data, setData] = useState<StopData[]>([]);

  useEffect(() => {
    fetch("/data.json")
      .then((res) => res.json())
      .then((json: StopData[]) => setData(json));
  }, []);

  if (data.length === 0) {
    return <div className="text-sm text-gray-400">Loading map…</div>;
  }

  const temps = data.map((d) => d.wet_bulb_temperature);
  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);

  const avgLat =
    data.reduce((sum, d) => sum + parseFloat(d.latitude), 0) / data.length;
  const avgLon =
    data.reduce((sum, d) => sum + parseFloat(d.longitude), 0) / data.length;

  return (
    <div className="w-full">
      <h2 className="text-lg font-semibold mb-1">Bus Stop Heat Map</h2>
      <p className="text-sm text-gray-500 mb-4">
        29 Phoenix bus stops, colored by wet-bulb temperature. Red runs
        hottest, green runs coolest in our sample.
      </p>
            <div className="rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 relative isolate z-0">
        <MapContainer
          center={[avgLat, avgLon]}
          zoom={11}
          style={{ height: "480px", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {data.map((stop) => (
            <CircleMarker
              key={stop.point_id}
              center={[parseFloat(stop.latitude), parseFloat(stop.longitude)]}
              radius={9}
              pathOptions={{
                color: "#1f2937",
                weight: 1,
                fillColor: colorForTemp(stop.wet_bulb_temperature, minTemp, maxTemp),
                fillOpacity: 0.85,
              }}
            >
              <Popup>
                <div className="text-xs">
                  <div className="font-semibold">{stop.stop_name}</div>
                  <div>{stop.area_category}</div>
                  <div>Shade: {stop.shade_coverage_pct}%</div>
                  <div>Wet-bulb: {stop.wet_bulb_temperature}°C</div>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
      <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full bg-[#16a34a] inline-block" /> Coolest
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full bg-[#f59e0b] inline-block" /> Moderate
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full bg-[#dc2626] inline-block" /> Hottest
        </span>
      </div>
    </div>
  );
}