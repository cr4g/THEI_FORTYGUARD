"use client";

import { useState } from "react";

export default function HeatPredictor() {
  const [shade, setShade] = useState(50);
  const [result, setResult] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  async function handlePredict() {
    setLoading(true);
    try {
      const res = await fetch(`/api/predict?shade=${shade}`);
      const data = await res.json();
      setResult(data.predicted_wet_bulb_temperature_c);
    } catch {
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full">
      <div className="flex items-center gap-2 mb-1">
        <h2 className="text-lg font-semibold">Heat Prediction Tool</h2>
        <div className="relative">
          <button
            onClick={() => setShowInfo(!showInfo)}
            onMouseEnter={() => setShowInfo(true)}
            onMouseLeave={() => setShowInfo(false)}
            className="w-5 h-5 rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 text-xs font-semibold flex items-center justify-center hover:bg-zinc-300 dark:hover:bg-zinc-600"
            aria-label="How this prediction works"
          >
            i
          </button>
          {showInfo && (
            <div className="absolute left-0 top-7 z-20 w-80 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg shadow-lg p-3 text-xs text-zinc-700 dark:text-zinc-200">
              <p className="mb-2">
                <span className="font-semibold">How this works:</span> we
                fit a linear regression on our 29 collected stops, using
                shade coverage % to predict wet-bulb temperature.
              </p>
              <p className="mb-2">
                The relationship is real but modest: r = -0.43, p = 0.02 —
                statistically significant, meaning it&apos;s unlikely to be
                random chance, though shade alone doesn&apos;t explain all
                of the temperature variation we saw.
              </p>
              <p>
                Use this as a directional estimate, not an exact forecast —
                it&apos;s built from a small sample at one point in time.
              </p>
            </div>
          )}
        </div>
      </div>
      <p className="text-sm text-gray-500 mb-4">
        Enter a shade coverage percentage for a hypothetical stop and see
        the predicted wet-bulb temperature.
      </p>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1">
          <label className="block text-sm text-zinc-600 dark:text-zinc-400 mb-1">
            Shade Coverage: {shade}%
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={shade}
            onChange={(e) => setShade(Number(e.target.value))}
            className="w-full"
          />
        </div>
        <button
          onClick={handlePredict}
          disabled={loading}
          className="rounded-lg bg-black dark:bg-white text-white dark:text-black px-5 py-2 text-sm font-medium hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Predicting…" : "Predict"}
        </button>
      </div>

      {result !== null && (
        <div className="mt-5 rounded-lg bg-zinc-100 dark:bg-zinc-900 p-4">
          <div className="text-sm text-zinc-500">Predicted wet-bulb temperature</div>
          <div className="text-3xl font-bold text-black dark:text-white">
            {result}°C
          </div>
        </div>
      )}
    </div>
  );
}