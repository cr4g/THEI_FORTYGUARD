"use client";

import { useEffect, useState } from "react";

type StopData = {
  point_id: string;
  stop_name: string;
  area_category: string;
  shade_coverage_pct: string;
  wet_bulb_temperature: number;
  apparent_temperature: number;
  surface_temp_c: number;
};

type RankedStop = StopData & {
  priorityScore: number;
};

// Priority score: higher wet-bulb temp + lower shade coverage = higher priority.
// Both inputs are normalized to a 0-1 scale then combined so neither metric
// dominates just because of its raw units (°C vs %).
function computePriority(data: StopData[]): RankedStop[] {
  const temps = data.map((d) => d.wet_bulb_temperature);
  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);
  const tempRange = maxTemp - minTemp || 1;

  return data
    .map((d) => {
      const tempNorm = (d.wet_bulb_temperature - minTemp) / tempRange; // 0 = coolest, 1 = hottest
      const shadeNorm = Number(d.shade_coverage_pct) / 100; // 0 = no shade, 1 = fully shaded
      // Priority rises with heat, falls with shade. Equal weight to both.
      const priorityScore = tempNorm * 0.5 + (1 - shadeNorm) * 0.5;
      return { ...d, priorityScore };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore);
}

function priorityLabel(score: number): { text: string; color: string } {
  if (score >= 0.7) return { text: "High", color: "bg-red-100 text-red-700" };
  if (score >= 0.4) return { text: "Medium", color: "bg-amber-100 text-amber-700" };
  return { text: "Low", color: "bg-green-100 text-green-700" };
}

export default function PolicySimulator() {
  const [data, setData] = useState<StopData[]>([]);
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    fetch("/data.json")
      .then((res) => res.json())
      .then((json: StopData[]) => setData(json));
  }, []);

  if (data.length === 0) {
    return <div className="text-sm text-gray-400">Loading table…</div>;
  }

  const ranked = computePriority(data);

  return (
    <div className="w-full">
      <div className="flex items-center gap-2 mb-1">
        <h2 className="text-lg font-semibold">Shade Investment Priority</h2>
        <div className="relative">
          <button
            onClick={() => setShowInfo(!showInfo)}
            onMouseEnter={() => setShowInfo(true)}
            onMouseLeave={() => setShowInfo(false)}
            className="w-5 h-5 rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 text-xs font-semibold flex items-center justify-center hover:bg-zinc-300 dark:hover:bg-zinc-600"
            aria-label="How priority is calculated"
          >
            i
          </button>
          {showInfo && (
            <div className="absolute left-0 top-7 z-10 w-72 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg shadow-lg p-3 text-xs text-zinc-700 dark:text-zinc-200">
              <p className="mb-2">
                <span className="font-semibold">Priority = 50% heat + 50% lack of shade.</span>
              </p>
              <p className="mb-2">
                Each stop&apos;s wet-bulb temperature and shade coverage are
                both scaled to a 0–1 range relative to the other 28 stops,
                then averaged evenly.
              </p>
              <p>
                A stop can score &quot;Low&quot; even with modest shade if
                it&apos;s also one of the coolest stops in the sample —
                temperature carries equal weight to shade in this version.
              </p>
            </div>
          )}
        </div>
      </div>
      <p className="text-sm text-gray-500 mb-4">
        Stops ranked by need — combining low shade coverage with high
        wet-bulb temperature. Top of the list is where new shade structures
        or tree canopy would help the most riders.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
              <th className="py-2 pr-3">#</th>
              <th className="py-2 pr-3">Stop</th>
              <th className="py-2 pr-3">Area</th>
              <th className="py-2 pr-3">Shade %</th>
              <th className="py-2 pr-3">Wet-Bulb °C</th>
              <th className="py-2 pr-3">Priority</th>
            </tr>
          </thead>
          <tbody>
            {ranked.map((stop, i) => {
              const label = priorityLabel(stop.priorityScore);
              return (
                <tr
                  key={stop.point_id}
                  className="border-b border-zinc-100 dark:border-zinc-900"
                >
                  <td className="py-2 pr-3 text-zinc-400">{i + 1}</td>
                  <td className="py-2 pr-3 font-medium text-black dark:text-zinc-100">
                    {stop.stop_name}
                  </td>
                  <td className="py-2 pr-3 text-zinc-500">{stop.area_category}</td>
                  <td className="py-2 pr-3 text-zinc-600 dark:text-zinc-400">
                    {stop.shade_coverage_pct}%
                  </td>
                  <td className="py-2 pr-3 text-zinc-600 dark:text-zinc-400">
                    {stop.wet_bulb_temperature}°C
                  </td>
                  <td className="py-2 pr-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${label.color}`}>
                      {label.text}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}