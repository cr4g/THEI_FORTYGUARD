import AnalyticsChart from "./components/AnalyticsChart";
import MapViewWrapper from "./components/MapViewWrapper";
import PolicySimulator from "./components/PolicySimulator";
import HeatPredictor from "./components/HeatPredictor";
import ThemeToggle from "./components/ThemeToggle";

export default function Home() {
  return (
    <div style={{ background: "var(--bg)", color: "var(--text)" }} className="min-h-screen">
      <header
        className="sticky top-0 z-50 backdrop-blur border-b"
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
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-16">
        <div
          className="text-xs font-mono uppercase tracking-wider mb-4 flex items-center gap-2"
          style={{ color: "var(--teal)" }}
        >
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--teal)" }} />
          Phoenix, Arizona
        </div>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight max-w-2xl">
          Transit Heat Equity Index
        </h1>
        <p className="mt-4 text-lg max-w-xl" style={{ color: "var(--text-mute)" }}>
          Mapping microclimate heat stress across 29 Phoenix bus stops, and
          showing where shade investment matters most.
        </p>

        <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-px rounded-xl overflow-hidden border" style={{ borderColor: "var(--line)", background: "var(--line)" }}>
          <div className="p-6" style={{ background: "var(--bg-card)" }}>
            <div className="text-3xl font-semibold" style={{ color: "var(--clay)" }}>29</div>
            <div className="text-xs mt-1" style={{ color: "var(--text-faint)" }}>Bus stops analyzed</div>
          </div>
          <div className="p-6" style={{ background: "var(--bg-card)" }}>
            <div className="text-3xl font-semibold" style={{ color: "var(--teal)" }}>-0.43</div>
            <div className="text-xs mt-1" style={{ color: "var(--text-faint)" }}>Shade–heat correlation</div>
          </div>
          <div className="p-6" style={{ background: "var(--bg-card)" }}>
            <div className="text-3xl font-semibold">0.02</div>
            <div className="text-xs mt-1" style={{ color: "var(--text-faint)" }}>p-value (significant)</div>
          </div>
          <div className="p-6" style={{ background: "var(--bg-card)" }}>
            <div className="text-3xl font-semibold" style={{ color: "var(--gold)" }}>3</div>
            <div className="text-xs mt-1" style={{ color: "var(--text-faint)" }}>Heat metrics tracked</div>
          </div>
        </div>

        <div className="mt-10 rounded-xl border p-6" style={{ borderColor: "var(--line)", background: "var(--bg-card)" }}>
          <MapViewWrapper />
        </div>

        <div className="mt-6 rounded-xl border p-6" style={{ borderColor: "var(--line)", background: "var(--bg-card)" }}>
          <AnalyticsChart />
        </div>

        <div className="mt-6 rounded-xl border p-6" style={{ borderColor: "var(--line)", background: "var(--bg-card)" }}>
          <HeatPredictor />
        </div>

        <div className="mt-6 rounded-xl border p-6" style={{ borderColor: "var(--line)", background: "var(--bg-card)" }}>
          <PolicySimulator />
        </div>
      </main>
    </div>
  );
}