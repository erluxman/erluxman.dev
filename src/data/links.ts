export type Category = "all" | "mobile" | "rust" | "ai" | "tools";

export type WorkItem = {
  id: string;
  label: string;
  href: string;
  summary: string;
  stack: string;
  kind: "Public OSS" | "Visual Showcase" | "Binary Release";
  categories: Exclude<Category, "all">[];
  dot: string;
};

export type SocialLink = {
  label: string;
  href: string;
  accent?: boolean;
};

export const CATEGORIES: { id: Category; label: string; key: string }[] = [
  { id: "all", label: "All", key: "1" },
  { id: "mobile", label: "Mobile", key: "2" },
  { id: "rust", label: "Rust", key: "3" },
  { id: "ai", label: "AI & MCP", key: "4" },
  { id: "tools", label: "Desktop & Tools", key: "5" },
];

export const PROOF_STATS: { value: string; label: string }[] = [
  { value: "8+ yrs", label: "Flutter & Kotlin" },
  { value: "1M+", label: "App Installs" },
  { value: "5,000+ hrs", label: "Upwork · 100% JSS" },
  { value: "2.9k ★", label: "Open Source" },
];

export const WORKS: WorkItem[] = [
  {
    id: "productive",
    label: "Life OS (Productive)",
    href: "https://github.com/erluxman/luxstore/tree/main/products/productive",
    summary:
      "Calm daily habits, focus, calendar & journal app — Flutter over a SQLCipher-encrypted Rust core, Cloudflare Durable Objects, and 279 design boards.",
    stack: "Flutter · Rust SQLCipher · CF Durable Obj",
    kind: "Visual Showcase",
    categories: ["mobile", "rust"],
    dot: "#FF7E57",
  },
  {
    id: "career-growth",
    label: "Career Growth",
    href: "https://github.com/erluxman/luxstore/tree/main/products/career-growth",
    summary:
      "Local-first Flutter app over a threaded Rust engine (flutter_rust_bridge, AgentDoor consent guardrails), Kotlin Compose widgets & Rust Cloudflare Worker.",
    stack: "Flutter · Rust FFI · CF Workers · D1/R2",
    kind: "Visual Showcase",
    categories: ["mobile", "rust", "ai"],
    dot: "#E9C46A",
  },
  {
    id: "system-visualizer",
    label: "System Visualizer",
    href: "https://github.com/erluxman/luxstore/tree/main/products/system-visualizer",
    summary:
      "Local-only Rust static analyzer mapping every screen, action & data path across Flutter, React, Cloudflare Workers & Android — zero cloud egress.",
    stack: "Rust · Electron 45 · React 19 · CLI",
    kind: "Binary Release",
    categories: ["rust", "tools"],
    dot: "#4FD1C5",
  },
  {
    id: "skill-router",
    label: "Skill Router Desktop",
    href: "https://github.com/erluxman/luxstore/tree/main/products/skill-router",
    summary:
      "100% pure Rust GPU-rendered desktop app (no browser/JS) with custom WGSL 3D shaders analyzing & replaying sessions across 10 AI coding agents.",
    stack: "Rust · egui · wgpu · WGSL · rusqlite",
    kind: "Visual Showcase",
    categories: ["rust", "ai", "tools"],
    dot: "#7ED6A5",
  },
  {
    id: "power-deck",
    label: "PowerDeck & Swift Edition",
    href: "https://github.com/erluxman/luxstore/tree/main/products/power-deck",
    summary:
      "Local-first deck & video studio with a built-in MCP server for live human + Claude/Codex co-editing, Swift 6/Metal renderer & Android MediaPipe/TFLite cam.",
    stack: "Electron · MCP · Swift/Metal · TFLite",
    kind: "Visual Showcase",
    categories: ["ai", "mobile", "tools"],
    dot: "#F4A261",
  },
  {
    id: "focus-pilot",
    label: "Focus Pilot (Captain Focus)",
    href: "https://github.com/erluxman/luxstore/tree/main/products/focus-pilot",
    summary:
      "Aviation-themed focus timer where every session is a flight — Flutter client backed by Hono Cloudflare Workers & Durable Objects RealtimeDocHub.",
    stack: "Flutter · CF Workers · Hono · Durable Obj",
    kind: "Visual Showcase",
    categories: ["mobile"],
    dot: "#7AA2F7",
  },
  {
    id: "bridza",
    label: "Aira (Bridza)",
    href: "https://bridza.erluxman.dev",
    summary:
      "Jira for the AI era — local-first AI workflow orchestrator where agent stages run as pure functions over git diffs on your own machine.",
    stack: "Electron 33 · React 19 · Git · AI Agents",
    kind: "Public OSS",
    categories: ["ai", "tools"],
    dot: "#FF7E57",
  },
  {
    id: "learn",
    label: "Learn for macOS",
    href: "https://github.com/erluxman/learn",
    summary:
      "Spotlight, overpowered — searches every macOS app's menu shortcuts, on-screen UI buttons, and terminal grids. Type what you see and it clicks it.",
    stack: "Swift · SwiftUI · Accessibility APIs · Carbon",
    kind: "Public OSS",
    categories: ["tools"],
    dot: "#EFE6D2",
  },
  {
    id: "dumblauncher",
    label: "DumbLauncher",
    href: "https://github.com/erluxman/dumblauncher",
    summary:
      "Minimalist native Android focus launcher with breathing interventions, Room persistence, feature flags, and 25+ Jetpack Compose UI tests.",
    stack: "Kotlin · Jetpack Compose · Room · KSP",
    kind: "Public OSS",
    categories: ["mobile"],
    dot: "#7ED6A5",
  },
  {
    id: "gitgraph",
    label: "gitGraph",
    href: "https://github.com/erluxman/gitgraph",
    summary:
      "Visual PR blast-radius analyzer using PageRank + in-degree dependency scoring, shipped as both Chrome & VS Code extensions.",
    stack: "TypeScript · PageRank · Chrome & VS Code Ext",
    kind: "Public OSS",
    categories: ["tools"],
    dot: "#E9C46A",
  },
  {
    id: "evo-4-omarchy",
    label: "evo-4-omarchy",
    href: "https://github.com/erluxman/evo-4-omarchy",
    summary:
      "Plug-and-play Audient EVO 4 bar widget with live meters and a custom zero-dropout Linux kernel module for Arch & Hyprland.",
    stack: "Python · QML · C Kernel Module (kmod)",
    kind: "Public OSS",
    categories: ["tools"],
    dot: "#4FD1C5",
  },
  {
    id: "awesomefluttertips",
    label: "Awesome Flutter Tips",
    href: "https://github.com/erluxman/awesomefluttertips",
    summary:
      "Curated Flutter & Dart architecture and UI engineering guide — 2,925+ GitHub stars and 248 forks across the community.",
    stack: "Flutter · Dart · 2.9k ★ Open Source",
    kind: "Public OSS",
    categories: ["mobile"],
    dot: "#7AA2F7",
  },
];

export const SOCIALS: SocialLink[] = [
  {
    label: "Hire on Upwork",
    href: "https://www.upwork.com/freelancers/erluxman",
    accent: true,
  },
  { label: "GitHub", href: "https://github.com/erluxman" },
  { label: "Lux Store", href: "https://github.com/erluxman/luxstore" },
  { label: "Blog", href: "https://blog.erluxman.dev" },
  { label: "X (@erluxman)", href: "https://x.com/erluxman" },
  {
    label: "Stack Overflow",
    href: "https://stackoverflow.com/users/story/erluxman",
  },
];
