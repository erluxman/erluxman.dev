import { useEffect, useMemo, useRef, useState } from "react";
import {
  CATEGORIES,
  PROOF_STATS,
  SOCIALS,
  WORKS,
  type Category,
} from "../data/links";

export default function Home() {
  const [category, setCategory] = useState<Category>("all");
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (e.key === "Escape") {
        setQuery("");
        setCategory("all");
        inputRef.current?.blur();
        return;
      }

      if (inInput) return;

      if (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        inputRef.current?.focus();
        return;
      }

      if (!e.metaKey && !e.ctrlKey && !e.altKey) {
        const hit = CATEGORIES.find((c) => c.key === e.key);
        if (hit) setCategory(hit.id);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WORKS.filter((item) => {
      if (category !== "all" && !item.categories.includes(category)) {
        return false;
      }
      if (!q) return true;
      return `${item.label} ${item.summary} ${item.stack} ${item.kind}`
        .toLowerCase()
        .includes(q);
    });
  }, [category, query]);

  return (
    <div className="bg-base text-ink flex min-h-dvh flex-col">
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 pt-10 pb-14 sm:px-8 sm:pt-12">
        <div className="animate-in space-y-6">
          {/* Top quiet meta bar — Life OS calm framing */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="bg-surface2 border-line2 text-ink inline-flex h-8 w-8 items-center justify-center rounded-full border font-mono text-xs font-bold">
                LB
              </span>
              <div className="leading-tight">
                <div className="text-ink text-sm font-bold tracking-tight">
                  erluxman
                </div>
                <div className="text-ink-faint font-mono text-[11px]">
                  Kathmandu · GMT+5:45
                </div>
              </div>
            </div>

            <nav className="flex flex-wrap items-center gap-1.5 pr-11 sm:pr-0">
              <a
                href="https://blog.erluxman.dev"
                target="_blank"
                rel="noreferrer"
                className="text-ink-dim hover:text-ink hover:bg-surface2 rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
              >
                Blog
              </a>
              <a
                href="https://github.com/erluxman"
                target="_blank"
                rel="noreferrer"
                className="text-ink-dim hover:text-ink hover:bg-surface2 rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
              >
                GitHub
              </a>
              <a
                href="https://github.com/erluxman/luxstore"
                target="_blank"
                rel="noreferrer"
                className="text-ink-dim hover:text-ink hover:bg-surface2 rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
              >
                Lux Store
              </a>
            </nav>
          </div>

          {/* Life OS Atmospheric Mountain Hero + Warm Parchment Focal Card */}
          <section className="relative">
            <div className="relative overflow-hidden rounded-[22px] border border-white/10">
              <HimalayanSky />
              <div className="relative z-10 px-6 pt-6 pb-20 sm:px-8 sm:pt-8 sm:pb-24">
                <div className="flex items-center justify-between font-mono text-[11px] font-semibold tracking-[0.09em] text-[#dce2f2]/85 uppercase">
                  <span>Laxman Bhattarai · Remote Worldwide</span>
                  <span className="hidden sm:inline">27.7172° N · 85.3240° E</span>
                </div>
                <h1 className="mt-2.5 text-3xl font-extrabold tracking-[-0.025em] text-[#f7f5ef] sm:text-4xl">
                  Mobile-first engineer building
                  <br className="hidden sm:block" /> local-first AI &amp; cross-platform tools.
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#e3e7f2]/85">
                  Eight years shipping production Flutter &amp; Kotlin/Android apps, now pairing mobile craft with Rust cores, Electron/MCP workflows, and Cloudflare edge backends.
                </p>
              </div>
            </div>

            {/* Signature Life OS Warm Parchment Card overlapping the horizon */}
            <div className="bg-paper text-paper-ink relative z-20 mx-3 -mt-14 rounded-[20px] px-5 py-5 shadow-[0_14px_34px_rgba(0,0,0,0.32)] sm:mx-6 sm:px-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="text-paper-dim font-mono text-[11px] font-bold tracking-[0.09em] uppercase">
                    Open for Work · Senior / Lead Remote &amp; Fractional Sprints
                  </div>
                  <div className="text-base font-extrabold tracking-[-0.015em] sm:text-[17px]">
                    Flutter · Kotlin · Rust · Electron / MCP · Cloudflare
                  </div>
                  <p className="text-paper-dim text-xs sm:text-[13px]">
                    Strong EU &amp; APAC overlap, async-native with US product teams.
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <a
                    href="https://www.upwork.com/freelancers/erluxman"
                    target="_blank"
                    rel="noreferrer"
                    className="bg-base text-ink inline-flex h-10 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold transition-opacity hover:opacity-90"
                  >
                    Hire on Upwork
                    <span aria-hidden="true">↗</span>
                  </a>
                  <a
                    href="https://github.com/erluxman/luxstore"
                    target="_blank"
                    rel="noreferrer"
                    className="border-paper-ink/20 text-paper-ink hover:bg-paper-ink/10 inline-flex h-10 items-center justify-center rounded-full border px-4 text-sm font-semibold transition-colors"
                  >
                    Showcases
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* Compact Proof Strip */}
          <section
            aria-label="Track record"
            className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
          >
            {PROOF_STATS.map((s) => (
              <div key={s.label} className="lo-card px-4 py-3">
                <div className="text-ink text-lg font-extrabold tracking-[-0.02em]">
                  {s.value}
                </div>
                <div className="text-ink-faint mt-0.5 font-mono text-[11px]">
                  {s.label}
                </div>
              </div>
            ))}
          </section>

          {/* Life OS Filter Bar + Live Search */}
          <section className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="tablist"
              aria-label="Filter projects by discipline"
              className="flex flex-wrap items-center gap-1.5"
            >
              {CATEGORIES.map((c) => {
                const active = category === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(c.id)}
                    className={
                      active
                        ? "bg-accent text-accent-ink inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition-colors"
                        : "bg-surface2 text-ink-dim hover:text-ink inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors"
                    }
                  >
                    <span>{c.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="bg-surface border-line focus-within:border-line2 flex h-9 w-full items-center gap-2 rounded-full border px-3.5 transition-colors sm:w-64">
              <SearchIcon />
              <input
                ref={inputRef}
                type="text"
                inputMode="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search projects"
                placeholder="Search stack or project…"
                className="text-ink placeholder:text-ink-faint w-full bg-transparent text-xs outline-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="text-ink-faint hover:text-ink font-mono text-[11px]"
                  aria-label="Clear search"
                >
                  ×
                </button>
              ) : (
                <span className="lo-kbd hidden sm:inline-flex">/</span>
              )}
            </div>
          </section>

          {/* Selected Work Grid — Calm Life OS Surfaces */}
          <section aria-label="Selected builds">
            <div className="mb-3 flex items-center justify-between px-1">
              <h2 className="lo-lbl">
                Selected Work · {filtered.length} of {WORKS.length}
              </h2>
              <span className="text-ink-faint font-mono text-[11px]">
                Private repos open visual showcases in Lux Store
              </span>
            </div>

            {filtered.length === 0 ? (
              <div className="lo-card px-6 py-10 text-center">
                <p className="text-ink-dim text-sm">
                  No builds match “{query}”.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCategory("all");
                  }}
                  className="bg-surface2 text-ink mt-3 rounded-full px-4 py-1.5 text-xs font-semibold"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {filtered.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="lo-card group hover:border-line2 flex flex-col justify-between p-4 transition-colors"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: item.dot }}
                            aria-hidden="true"
                          />
                          <h3 className="text-ink group-hover:text-accent text-[15px] font-bold tracking-[-0.01em] transition-colors">
                            {item.label}
                          </h3>
                        </div>
                        <span className="text-ink-faint group-hover:text-ink font-mono text-xs transition-colors">
                          ↗
                        </span>
                      </div>

                      <p className="text-ink-dim mt-2 text-[13px] leading-relaxed">
                        {item.summary}
                      </p>
                    </div>

                    <div className="border-line/70 mt-3.5 flex items-center justify-between gap-2 border-t pt-2.5">
                      <span className="text-ink-faint truncate font-mono text-[11px]">
                        {item.stack}
                      </span>
                      <span className="bg-surface2 text-ink-dim shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium">
                        {item.kind}
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Life OS Quiet Keyboard & Social Footer */}
      <footer className="border-line border-t px-5 py-5 sm:px-8">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-3 sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs">
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className={
                  s.accent
                    ? "text-accent hover:text-ink font-bold transition-colors"
                    : "text-ink-dim hover:text-ink transition-colors"
                }
              >
                {s.label}
              </a>
            ))}
          </div>

          <div className="text-ink-faint hidden items-center gap-2 font-mono text-[11px] md:flex">
            <span className="lo-kbd">/</span>
            <span>search</span>
            <span className="lo-kbd">1–5</span>
            <span>filter</span>
            <span className="lo-kbd">T</span>
            <span>theme</span>
            <span className="lo-kbd">Esc</span>
            <span>reset</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function HimalayanSky() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 960 280"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id="loSky" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#1e2d4d" />
          <stop offset="52%" stopColor="#465e8a" />
          <stop offset="100%" stopColor="#8fa0bd" />
        </linearGradient>
        <radialGradient id="loGlow" cx="76%" cy="56%" r="32%">
          <stop offset="0%" stopColor="#f5e6c8" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#f0cfa0" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#f0cfa0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="960" height="280" fill="url(#loSky)" />
      <rect width="960" height="280" fill="url(#loGlow)" />
      {/* Distant ridges */}
      <path
        d="M0 175 L120 148 L245 162 L390 132 L525 154 L680 124 L820 145 L960 128 L960 280 L0 280 Z"
        fill="#394c70"
        opacity="0.55"
      />
      {/* Mid ridges */}
      <path
        d="M0 202 L145 178 L285 192 L440 165 L600 184 L755 160 L960 176 L960 280 L0 280 Z"
        fill="#26344f"
        opacity="0.78"
      />
      {/* Foreground ridge silhouette */}
      <path
        d="M0 228 L160 210 L320 222 L510 202 L700 218 L860 204 L960 214 L960 280 L0 280 Z"
        fill="#171e2e"
      />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      width="14"
      height="14"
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
