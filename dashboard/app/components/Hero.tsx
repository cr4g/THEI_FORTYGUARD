"use client";

export default function Hero() {
  return (
    <div className="relative w-full h-[600px] overflow-hidden rounded-b-2xl">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src="/hero-video.mp4" type="video/mp4" />
      </video>

      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(23,19,16,0.75) 0%, rgba(23,19,16,0.45) 50%, rgba(23,19,16,0.2) 100%)",
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto h-full flex flex-col justify-center px-6">
        <div
          className="text-xs font-mono uppercase tracking-wider mb-4 flex items-center gap-2"
          style={{ color: "var(--gold)" }}
        >
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--gold)" }} />
          Phoenix, Arizona
        </div>
        <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight max-w-2xl text-white leading-tight">
          Help close the heat gap at Phoenix bus stops.
        </h1>
        <p className="mt-4 text-lg max-w-xl text-white/80">
          Mapping microclimate heat stress across 29 transit stops — and
          showing where shade investment matters most.
        </p>
        <div className="mt-8">
          <a
            href="#priority-table"
            className="inline-block rounded-full px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-105"
            style={{ background: "var(--clay)" }}
          >
            See priority stops →
          </a>
        </div>
      </div>
    </div>
  );
}