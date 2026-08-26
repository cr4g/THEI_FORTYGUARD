"use client";

import { useState } from "react";

type StatCardProps = {
  value: string;
  valueColor: string;
  label: string;
  explanation: string;
};

export default function StatCard({ value, valueColor, label, explanation }: StatCardProps) {
  const [show, setShow] = useState(false);

  return (
    <div
      className="p-6 relative cursor-help"
      style={{ background: "var(--bg-card)" }}
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      onClick={() => setShow(!show)}
    >
      <div className="text-3xl font-semibold" style={{ color: valueColor }}>
        {value}
      </div>
      <div className="text-xs mt-1" style={{ color: "var(--text-faint)" }}>
        {label}
      </div>

      {show && (
        <div
          className="absolute left-0 top-full mt-2 z-20 w-64 rounded-lg border p-3 text-xs shadow-lg"
          style={{
            background: "var(--bg-card)",
            borderColor: "var(--line)",
            color: "var(--text-mute)",
          }}
        >
          {explanation}
        </div>
      )}
    </div>
  );
}