import { NAV, PROJECTS, SOCIALS } from "../data/links";

export default function Home() {
  return (
    <div className="bg-aura flex min-h-dvh flex-col">
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-20">
        <div className="animate-in flex w-full max-w-xl flex-col items-center text-center">
          {/* Wordmark — Google-minimal focal point */}
          <h1 className="font-mono text-5xl font-semibold tracking-tight sm:text-6xl">
            <span className="text-ink">erlux</span>
            <span className="text-accent">man</span>
          </h1>

          <p className="text-ink-dim mt-4 text-base sm:text-lg">
            Laxman Bhattarai — Android &amp; Flutter developer,
            <br className="hidden sm:block" /> building tools for developers.
          </p>

          {/* Search-style focal element (decorative for now) */}
          <div className="mt-9 w-full max-w-md">
            <div className="border-line bg-surface/70 focus-within:border-accent flex items-center gap-3 rounded-full border px-5 py-3 backdrop-blur transition-colors">
              <SearchIcon />
              <input
                type="text"
                inputMode="search"
                aria-label="Explore erluxman"
                placeholder="Explore — projects, blog, links…"
                className="text-ink placeholder:text-ink-faint w-full bg-transparent text-sm outline-none"
              />
            </div>
          </div>

          {/* Primary destinations */}
          <nav className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            {NAV.map((item) => (
              <a
                key={item.label}
                href={item.href}
                title={item.hint}
                className="border-line bg-surface/60 text-ink-dim hover:text-ink hover:border-accent-soft rounded-full border px-4 py-2 text-sm transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Projects, briefly */}
          <div className="mt-12 grid w-full gap-3 sm:grid-cols-2">
            {PROJECTS.map((p) => (
              <a
                key={p.label}
                href={p.href}
                className="group border-line bg-surface/40 hover:border-accent-soft hover:bg-surface rounded-2xl border p-4 text-left transition-colors"
              >
                <div className="text-ink group-hover:text-accent flex items-center justify-between text-sm font-medium transition-colors">
                  {p.label}
                  <span className="text-ink-faint group-hover:text-accent">
                    ↗
                  </span>
                </div>
                <p className="text-ink-faint mt-1 text-xs">{p.hint}</p>
              </a>
            ))}
          </div>
        </div>
      </main>

      <footer className="border-line/60 border-t px-6 py-6">
        <div className="text-ink-faint mx-auto flex max-w-xl flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs">
          {SOCIALS.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              className={
                s.accent
                  ? "text-accent hover:text-ink font-semibold transition-colors"
                  : "hover:text-ink transition-colors"
              }
            >
              {s.label}
            </a>
          ))}
          <span className="text-ink-faint/60">·</span>
          <span>Kathmandu, Nepal</span>
        </div>
      </footer>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-ink-faint shrink-0"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}
