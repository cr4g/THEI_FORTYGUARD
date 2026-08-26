"use client";

import { useEffect, useState } from "react";

type StopData = {
  point_id: string;
  shade_coverage_pct: string;
};

const SHELTER_COST_2019 = 10000; // Phoenix Public Transit Dept figure, via KJZZ (2019)
const INFLATION_2019_TO_2026 = 0.292; // ~29.2% cumulative US CPI inflation, 2019-2026
const SHELTER_COST_2026 = Math.round(SHELTER_COST_2019 * (1 + INFLATION_2019_TO_2026));
const FULL_SHADE_REDUCTION_C = 0.238; // from our regression: 0% -> 100% shade coverage

export default function CostCallout() {
  const [showInfo, setShowInfo] = useState(false);
  const [data, setData] = useState<StopData[]>([]);

  useEffect(() => {
    fetch("/data.json")
      .then((res) => res.json())
      .then((json: StopData[]) => setData(json));
  }, []);

  const costPerDegree = Math.round(SHELTER_COST_2026 / FULL_SHADE_REDUCTION_C);
  const unshadedCount = data.filter((d) => Number(d.shade_coverage_pct) === 0).length;
  const totalCostToShadeAll = unshadedCount * SHELTER_COST_2026;

  return (
    <div className="w-full">
      <div className="flex items-center gap-2 mb-1">
        <h2 className="text-lg font-semibold">Cost of Cooling</h2>
        <div className="relative">
          <button
            onClick={() => setShowInfo(!showInfo)}
            onMouseEnter={() => setShowInfo(true)}
            onMouseLeave={() => setShowInfo(false)}
            className="w-5 h-5 rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 text-xs font-semibold flex items-center justify-center hover:bg-zinc-300 dark:hover:bg-zinc-600"
            aria-label="How this is calculated"
          >
            i
          </button>
          {showInfo && (
            <div className="absolute left-0 top-7 z-20 w-80 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg shadow-lg p-3 text-xs text-zinc-700 dark:text-zinc-200">
              <p className="mb-2">
                <span className="font-semibold">Calculation:</span> $10,000
                (Phoenix Public Transit Dept.&apos;s reported cost per new bus
                shelter, via KJZZ, 2019), adjusted for ~29.2% cumulative US
                CPI inflation to 2026 (≈$12,920), ÷ 0.238°C (our
                regression&apos;s predicted wet-bulb temperature drop from 0%
                to 100% shade coverage).
              </p>
              <p>
                <span className="font-semibold">Honest limitation:</span> this
                is a modest per-degree return based on a small 29-stop
                sample. Shelters also deliver benefits beyond temperature —
                UV protection, rain cover, seating — that this number
                doesn&apos;t capture. A larger study would likely sharpen
                this estimate.
              </p>
            </div>
          )}
        </div>
      </div>
      <p className="text-sm text-gray-500 mb-4">
        What it would cost, per degree of measured cooling, to shade a stop.
      </p>

      {/* Main callout number */}
      <div
        className="rounded-xl p-6 relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, var(--clay-dim), var(--gold-dim))` }}
      >
        <div className="absolute -right-4 -top-4 text-8xl opacity-10">🌡️</div>
        <div className="relative">
          <div className="text-5xl font-bold tracking-tight" style={{ color: "var(--clay)" }}>
            ${costPerDegree.toLocaleString()}
          </div>
          <div className="text-sm mt-1 font-medium" style={{ color: "var(--text-mute)" }}>
            per 1°C of wet-bulb cooling, per shelter installed
          </div>
        </div>
      </div>

      {/* Visual breakdown equation */}
      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm font-mono">
        <span
          className="px-3 py-1.5 rounded-lg border"
          style={{ borderColor: "var(--line)", background: "var(--bg-card)" }}
        >
          ${SHELTER_COST_2026.toLocaleString()} shelter
        </span>
        <span style={{ color: "var(--text-faint)" }}>÷</span>
        <span
          className="px-3 py-1.5 rounded-lg border"
          style={{ borderColor: "var(--line)", background: "var(--bg-card)" }}
        >
          {FULL_SHADE_REDUCTION_C}°C reduction
        </span>
        <span style={{ color: "var(--text-faint)" }}>=</span>
        <span
          className="px-3 py-1.5 rounded-lg border font-semibold"
          style={{ borderColor: "var(--clay)", background: "var(--clay-dim)", color: "var(--clay)" }}
        >
          ${costPerDegree.toLocaleString()}/°C
        </span>
      </div>

      {/* Inflation comparison badge */}
      <div className="mt-4 flex items-center gap-3 text-xs" style={{ color: "var(--text-faint)" }}>
        <span className="px-2 py-1 rounded-full border" style={{ borderColor: "var(--line)" }}>
          2019: ${SHELTER_COST_2019.toLocaleString()}
        </span>
        <span>→</span>
        <span
          className="px-2 py-1 rounded-full border font-medium"
          style={{ borderColor: "var(--teal)", color: "var(--teal)" }}
        >
          2026: ${SHELTER_COST_2026.toLocaleString()} (+29.2% inflation)
        </span>
      </div>

      {/* Total investment breakdown for the sample */}
      {data.length > 0 && (
        <div
          className="mt-6 rounded-xl border p-5"
          style={{ borderColor: "var(--line)", background: "var(--bg-card)" }}
        >
          <div className="text-sm font-semibold mb-3">
            What it would take to shade every unshaded stop in our sample
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="text-2xl font-bold" style={{ color: "var(--clay)" }}>
                {unshadedCount}
              </div>
              <div className="text-xs mt-0.5" style={{ color: "var(--text-faint)" }}>
                unshaded stops (0%)
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold" style={{ color: "var(--text)" }}>
                ×
              </div>
              <div className="text-xs mt-0.5" style={{ color: "var(--text-faint)" }}>
                ${SHELTER_COST_2026.toLocaleString()} each
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold" style={{ color: "var(--teal)" }}>
                ${totalCostToShadeAll.toLocaleString()}
              </div>
              <div className="text-xs mt-0.5" style={{ color: "var(--text-faint)" }}>
                total estimated cost
              </div>
            </div>
          </div>
          <div className="text-xs mt-3 pt-3 border-t" style={{ borderColor: "var(--line)", color: "var(--text-faint)" }}>
            For context: this would be a small fraction of Phoenix&apos;s
            $60M Shade Phoenix initiative, which funds 550 shade structures
            citywide over 5 years.
          </div>
        </div>
      )}
    </div>
  );
}