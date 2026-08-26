"use client";

import AnalyticsChart from "./components/AnalyticsChart";
import MapViewWrapper from "./components/MapViewWrapper";
import PolicySimulator from "./components/PolicySimulator";
import HeatPredictor from "./components/HeatPredictor";
import ThemeToggle from "./components/ThemeToggle";
import Hero from "./components/Hero";
import StatCard from "./components/StatCard";
import CostCallout from "./components/CostCallout";
import Footer from "./components/Footer";

const NAV_LINKS = [
  { href: "#map", label: "Map" },
  { href: "#analytics", label: "Analytics" },
  { href: "#predictor", label: "Predictor" },
  { href: "#cost", label: "Cost" },
  { href: "#priority-table", label: "Priority" },
];

export default function Home() {
  return (
    <div style={{ background: "var(--bg)", color: "var(--text)" }} className="min-h-screen">
      <header
        className="sticky top-0 z-[9999] backdrop-blur border-b isolate"
        style={{ borderColor: "var(--line)", background: "color-mix(in srgb, var(--bg) 92%, transparent)" }}
      >
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm"
              style={{ background: `linear-gradient(135deg, var(--clay), var(--gold))`, color: "#171310" }}
            >
              T
            </div>
            <span className="font-semibold">THEI</span>
          </div>

          <nav className="hidden sm:flex items-center gap-6">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium transition-opacity hover:opacity-70"
                style={{ color: "var(--text-mute)" }}
              >
                {link.label}
              </a>
            ))}

          <ThemeToggle />
          </nav>
        </div>
      </header>

      <Hero />

      <main className="max-w-5xl mx-auto px-6 py-16">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-px rounded-xl border" style={{ borderColor: "var(--line)", background: "var(--line)" }}>
          <StatCard
            value="29"
            valueColor="var(--clay)"
            label="Bus stops analyzed"
            explanation="We selected 29 Phoenix bus stops covering a mix of shaded (tree canopy, structural) and fully unshaded locations, across downtown, industrial, and residential areas."
          />
          <StatCard
            value="-0.43"
            valueColor="var(--teal)"
            label="Shade–heat correlation"
            explanation="Pearson correlation coefficient between shade coverage % and wet-bulb temperature. Negative means more shade is associated with lower temperature — a moderate-strength relationship."
          />
          <StatCard
            value="0.02"
            valueColor="var(--text)"
            label="p-value (significant)"
            explanation="A p-value under 0.05 means this pattern is statistically significant — unlikely to be random chance, given our 29-stop sample."
          />
          <StatCard
            value="3"
            valueColor="var(--gold)"
            label="Heat metrics tracked"
            explanation="We collected apparent temperature, wet-bulb temperature, and surface temperature from FortyGuard's API for every stop."
          />
        </div>

        <div id="map" className="mt-10 rounded-xl border p-6 scroll-mt-24" style={{ borderColor: "var(--line)", background: "var(--bg-card)" }}>
          <MapViewWrapper />
        </div>

        <div id="analytics" className="mt-6 rounded-xl border p-6 scroll-mt-24" style={{ borderColor: "var(--line)", background: "var(--bg-card)" }}>
          <AnalyticsChart />
        </div>

        <div id="predictor" className="mt-6 rounded-xl border p-6 scroll-mt-24" style={{ borderColor: "var(--line)", background: "var(--bg-card)" }}>
          <HeatPredictor />
        </div>

        <div id="cost" className="mt-6 rounded-xl border p-6 scroll-mt-24" style={{ borderColor: "var(--line)", background: "var(--bg-card)" }}>
          <CostCallout />
        </div>

        <div id="priority-table" className="mt-6 rounded-xl border p-6 scroll-mt-24" style={{ borderColor: "var(--line)", background: "var(--bg-card)" }}>
          <PolicySimulator />
        </div>
      </main>

      <Footer />
    </div>
  );
}