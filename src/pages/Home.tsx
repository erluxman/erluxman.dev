import { useMemo, useState } from "react";
import { NAV, PRIVATE_SYSTEMS, PROJECTS, SOCIALS } from "../data/links";

export default function Home() {
  const [query, setQuery] = useState("");

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PROJECTS;
    return PROJECTS.filter((p) =>
      `${p.label} ${p.hint ?? ""} ${p.tag ?? ""}`.toLowerCase().includes(q),
    );
  }, [query]);

  const filteredPrivate = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRIVATE_SYSTEMS;
    return PRIVATE_SYSTEMS.filter((p) =>
      `${p.name} ${p.summary} ${p.stack}`.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="bg-aura flex min-h-dvh flex-col">
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
        <div className="animate-in flex w-full max-w-2xl flex-col items-center text-center">
          {/* Wordmark — Google-minimal focal point */}
          <h1 className="font-mono text-5xl font-semibold tracking-tight sm:text-6xl">
            <span className="text-ink">erlux</span>
            <span className="text-accent">man</span>
          </h1>

          <p className="text-ink-dim mt-4 text-base sm:text-lg">
            Laxman Bhattarai — Senior Mobile &amp; AI Systems Engineer
            <br className="hidden sm:block" /> Flutter, Kotlin, Rust, Electron,
            MCP &amp; Cloudflare.
          </p>

          <p className="text-ink-faint mt-2 text-xs sm:text-sm">
            8+ yrs mobile (1M+ installs) · Upwork Top Rated Plus (100% JSS, 5k+
            hrs) · 2.9k★ OSS · Remote Worldwide
          </p>

          {/* Live filter search bar */}
          <div className="mt-8 w-full max-w-md">
            <div className="border-line bg-surface/70 focus-within:border-accent flex items-center gap-3 rounded-full border px-5 py-3 backdrop-blur transition-colors">
              <SearchIcon />
              <input
                type="text"
                inputMode="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Filter projects by name or stack"
                placeholder="Filter — Rust, Flutter, MCP, Swift, Kotlin…"
                className="text-ink placeholder:text-ink-faint w-full bg-transparent text-sm outline-none"
              />
            </div>
          </div>

          {/* Primary destinations */}
          <nav className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            {NAV.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noreferrer" : undefined}
                title={item.hint}
                className="border-line bg-surface/60 text-ink-dim hover:text-ink hover:border-accent-soft rounded-full border px-4 py-2 text-sm transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Public Projects */}
          <div className="mt-11 w-full text-left">
            <h2 className="text-ink-faint mb-3 px-1 font-mono text-xs tracking-wider uppercase">
              Public Builds
            </h2>
            <div className="grid w-full gap-3 sm:grid-cols-2">
              {filteredProjects.map((p) => (
                <a
                  key={p.label}
                  href={p.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group border-line bg-surface/40 hover:border-accent-soft hover:bg-surface rounded-2xl border p-4 text-left transition-colors"
                >
                  <div className="text-ink group-hover:text-accent flex items-center justify-between text-sm font-medium transition-colors">
                    <span>{p.label}</span>
                    <span className="text-ink-faint group-hover:text-accent">
                      ↗
                    </span>
                  </div>
                  <p className="text-ink-faint mt-1 text-xs">{p.hint}</p>
                  {p.tag && (
                    <p className="text-accent/80 mt-2 font-mono text-[11px]">
                      {p.tag}
                    </p>
                  )}
                </a>
              ))}
            </div>
          </div>

          {/* Private Systems (visual showcases in Lux Store) */}
          {filteredPrivate.length > 0 && (
            <div className="mt-10 w-full text-left">
              <h2 className="text-ink-faint mb-3 px-1 font-mono text-xs tracking-wider uppercase">
                Selected Private Systems · Visual Showcases
              </h2>
              <div className="grid w-full gap-3 sm:grid-cols-2">
                {filteredPrivate.map((p) => (
                  <a
                    key={p.name}
                    href={p.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group border-line/70 bg-surface/25 hover:border-accent-soft hover:bg-surface rounded-2xl border p-4 text-left transition-colors"
                  >
                    <div className="text-ink group-hover:text-accent flex items-center justify-between text-sm font-medium transition-colors">
                      <span>{p.name}</span>
                      <span className="text-ink-faint group-hover:text-accent">
                        ↗
                      </span>
                    </div>
                    <p className="text-ink-faint mt-1 text-xs">{p.summary}</p>
                    <p className="text-ink-dim mt-2 font-mono text-[11px]">
                      {p.stack}
                    </p>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="border-line/60 border-t px-6 py-6">
        <div className="text-ink-faint mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs">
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
          <span>Kathmandu, Nepal (GMT+5:45 · Remote Worldwide)</span>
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
