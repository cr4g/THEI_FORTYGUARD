"use client";

import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useEffect, useState } from "react";

type StopData = {
  point_id: string;
  stop_name: string;
  shade_status: string;
  area_category: string;
  shade_coverage_pct: string;
  wet_bulb_temperature: number;
  apparent_temperature: number;
  surface_temp_c: number;
};

type PlottedStop = StopData & {
  jitter_shade: number;
  jitter_temp: number;
};

// Deterministic jitter based on point_id so the same stop always lands in
// the same spot on re-renders (not random each refresh).
function mulberry32(seed: number): number {
  let t = seed + 0x6d2b79f5;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function seededJitter(pointId: string, axisSalt: number, range: number): number {
  const seed = (parseInt(pointId, 10) * 2 + axisSalt) * 999331;
  return (mulberry32(seed) - 0.5) * range;
}

function addJitter(data: StopData[]): PlottedStop[] {
  return data.map((d) => ({
    ...d,
    jitter_shade: Number(d.shade_coverage_pct) + seededJitter(d.point_id, 0, 10),
    jitter_temp: d.wet_bulb_temperature + seededJitter(d.point_id, 1, 0.25),
  }));
}

function groupByShade(data: PlottedStop[]) {
  const unshaded = data.filter((d) => Number(d.shade_coverage_pct) === 0);
  const partiallyShaded = data.filter(
    (d) => Number(d.shade_coverage_pct) > 0 && Number(d.shade_coverage_pct) < 90
  );
  const heavilyShaded = data.filter((d) => Number(d.shade_coverage_pct) >= 90);
  return { unshaded, partiallyShaded, heavilyShaded };
}

export default function AnalyticsChart() {
  const [data, setData] = useState<StopData[]>([]);

  useEffect(() => {
    fetch("/data.json")
      .then((res) => res.json())
      .then((json: StopData[]) => setData(json));
  }, []);

  if (data.length === 0) {
    return <div className="text-sm text-gray-400">Loading chart…</div>;
  }

  const plotted = addJitter(data);
  const { unshaded, partiallyShaded, heavilyShaded } = groupByShade(plotted);

  return (
    <div className="w-full">
      <h2 className="text-lg font-semibold mb-1">
        Shade Coverage vs. Wet-Bulb Temperature
      </h2>
      <p className="text-sm text-gray-500 mb-4">
        Across 29 Phoenix bus stops, stops with more shade tend to run
        cooler on this heat-stress metric (r = -0.43, p = 0.02). Points are
        slightly spread out (jittered) so overlapping stops with identical
        readings are still visible — hover any dot for the exact values.
      </p>
      <ResponsiveContainer width="100%" height={380}>
        <ScatterChart margin={{ top: 20, right: 20, bottom: 30, left: 50 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            type="number"
            dataKey="jitter_shade"
            name="Shade Coverage"
            unit="%"
            domain={[-5, 100]}
            label={{ value: "Shade Coverage (%)", position: "insideBottom", offset: -15 }}
          />
          <YAxis
            type="number"
            dataKey="jitter_temp"
            name="Wet-Bulb Temp"
            unit="°C"
            domain={["auto", "auto"]}
            width={90}
            label={{
              value: "Wet-Bulb Temp (°C)",
              angle: -90,
              position: "insideLeft",
              style: { textAnchor: "middle" },
              dx: -20,
            }}
          />
          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            content={({ active, payload }) => {
              if (!active || !payload || !payload.length) return null;
              const point = payload[0].payload as PlottedStop;
              const pct = Number(point.shade_coverage_pct);

              let interpretation = "";
              if (pct === 0) {
                interpretation =
                  "No shade cover — this stop sits at the higher end of heat exposure in our sample.";
              } else if (pct < 90) {
                interpretation =
                  "Partial shade — moderate heat exposure, better than fully unshaded stops.";
              } else {
                interpretation =
                  "Heavily shaded — this stop tends to run cooler on the wet-bulb metric.";
              }

              return (
                <div className="bg-white border rounded shadow-sm p-3 text-xs text-black max-w-[220px]">
                  <div className="font-semibold text-black mb-1">{point.stop_name}</div>
                  <div className="text-black">{point.area_category}</div>
                  <div className="text-black">Shade: {point.shade_coverage_pct}%</div>
                  <div className="text-black mb-1">Wet-bulb: {point.wet_bulb_temperature}°C</div>
                  <div className="text-black italic border-t pt-1 mt-1">{interpretation}</div>
                </div>
              );
            }}
          />
          <Legend verticalAlign="top" height={36} />
          <Scatter name="Unshaded (0%)" data={unshaded} fill="#dc2626" />
          <Scatter name="Partial Shade" data={partiallyShaded} fill="#f59e0b" />
          <Scatter name="Heavily Shaded (90%+)" data={heavilyShaded} fill="#16a34a" />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}