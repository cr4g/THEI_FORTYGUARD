const REFERENCES = [
  {
    label: "KJZZ (2019) — Phoenix bus shelter cost ($10,000 each)",
    url: "https://www.kjzz.org/2019-02-06/content-758205-qaz-when-does-phoenix-decide-replace-bus-stops",
  },
  {
    label: "Next City — Shade Phoenix plan ($60M, 550 shelters, 27,000 trees)",
    url: "https://nextcity.org/urbanist-news/phoenix-new-shade-plan-bus-shelters-trees-extreme-heat",
  },
  {
    label: "Smart Cities Dive — coverage of Phoenix's shade plan",
    url: "https://www.smartcitiesdive.com/news/phoenix-shade-plan-built-tree-canopy-extreme-heat/736789/",
  },
  {
    label: "AZFamily (2024) — new shade structures added at Phoenix bus stops",
    url: "https://www.azfamily.com/2024/07/11/city-phoenix-adds-new-shade-structures-bus-stops/",
  },
  {
    label: "U.S. Bureau of Labor Statistics — CPI inflation data (2019–2026)",
    url: "https://www.bls.gov/data/inflation_calculator.htm",
  },
];

const GITHUB_URL = "https://github.com/cr4g/THEI_FORTYGUARD";

export default function Footer() {
  return (
    <footer
      className="border-t mt-16"
      style={{ borderColor: "var(--line)", background: "var(--bg-card)" }}
    >
      <div className="max-w-5xl mx-auto px-6 py-10 grid sm:grid-cols-2 gap-8 text-sm">
        <div>
          <div className="font-semibold mb-2">Transit Heat Equity Index</div>
          <p style={{ color: "var(--text-mute)" }}>
            Built by Achilles Craig Noel Dematera and Arooj Fatima for the
            FortyGuard Hackathon &apos;26.
          </p>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-3 underline"
            style={{ color: "var(--teal)" }}
          >
            Click to view source on Github 
          </a>
        </div>

        <div>
          <div className="font-semibold mb-2">References</div>
          <ul className="space-y-1.5">
            {REFERENCES.map((ref) => (
              <li key={ref.url}>
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:opacity-80"
                  style={{ color: "var(--text-mute)" }}
                >
                  {ref.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}