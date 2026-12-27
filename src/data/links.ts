export type LinkItem = {
  label: string;
  href: string;
  hint?: string;
  tag?: string;
  external?: boolean;
  accent?: boolean;
};

export const SOCIALS: LinkItem[] = [
  {
    label: "Hire me on Upwork (Top Rated Plus)",
    href: "https://www.upwork.com/freelancers/erluxman",
    external: true,
    accent: true,
  },
  { label: "GitHub", href: "https://github.com/erluxman", external: true },
  { label: "X / Twitter", href: "https://x.com/erluxman", external: true },
  {
    label: "Stack Overflow",
    href: "https://stackoverflow.com/users/story/erluxman",
    external: true,
  },
];

export const PROJECTS: LinkItem[] = [
  {
    label: "Aira (Bridza)",
    href: "https://bridza.erluxman.dev",
    hint: "Local-first AI agent workflow pipeline backed by git diffs",
    tag: "Electron · React · AI",
    external: true,
  },
  {
    label: "System Visualizer",
    href: "https://github.com/erluxman/luxstore/tree/main/products/system-visualizer",
    hint: "Local-only Rust static analyzer mapping screens, actions & data paths",
    tag: "Rust · Electron · CLI",
    external: true,
  },
  {
    label: "Learn",
    href: "https://github.com/erluxman/learn",
    hint: "Spotlight, overpowered — search & click any macOS UI or menu shortcut",
    tag: "SwiftUI · macOS",
    external: true,
  },
  {
    label: "gitGraph",
    href: "https://github.com/erluxman/gitgraph",
    hint: "PageRank PR blast-radius visualizer for Chrome & VS Code",
    tag: "TypeScript · Extensions",
    external: true,
  },
  {
    label: "Skills Router",
    href: "https://github.com/erluxman/skills_router",
    hint: "Deterministic 23-intent skill router & context governor for AI agents",
    tag: "AI Agents · Hooks",
    external: true,
  },
  {
    label: "DumbLauncher",
    href: "https://github.com/erluxman/dumblauncher",
    hint: "Minimalist native Android focus launcher with Room & Compose tests",
    tag: "Kotlin · Compose",
    external: true,
  },
  {
    label: "evo-4-omarchy",
    href: "https://github.com/erluxman/evo-4-omarchy",
    hint: "Audient EVO 4 audio control & zero-dropout Linux kernel module",
    tag: "Python · QML · C kmod",
    external: true,
  },
  {
    label: "Awesome Flutter Tips",
    href: "https://github.com/erluxman/awesomefluttertips",
    hint: "2,900+ ★ curated Flutter & Dart architecture and UI reference",
    tag: "Flutter · 2.9k ★",
    external: true,
  },
];

export const PRIVATE_SYSTEMS: {
  name: string;
  href: string;
  summary: string;
  stack: string;
}[] = [
  {
    name: "Career Growth",
    href: "https://github.com/erluxman/luxstore/tree/main/products/career-growth",
    summary:
      "Local-first Flutter app over a threaded Rust engine with permissioned AgentDoor guardrails & Rust Cloudflare Worker.",
    stack: "Flutter · Rust FFI · CF Workers · D1 · R2",
  },
  {
    name: "Skill Router Desktop",
    href: "https://github.com/erluxman/luxstore/tree/main/products/skill-router",
    summary:
      "100% pure Rust GPU-rendered desktop app (zero browser/JS) with WGSL 3D shaders analyzing 10 AI coding agents.",
    stack: "Rust · egui · wgpu · WGSL",
  },
  {
    name: "PowerDeck & PowerDeck Swift",
    href: "https://github.com/erluxman/luxstore/tree/main/products/power-deck",
    summary:
      "Local-first video & deck editor with a built-in MCP server for live human + AI co-editing & Android MediaPipe/TFLite cam.",
    stack: "Electron · MCP · Swift 6/Metal · TFLite",
  },
  {
    name: "Life OS & Focus Pilot",
    href: "https://github.com/erluxman/luxstore/tree/main/products/productive",
    summary:
      "Flutter apps backed by a SQLCipher-encrypted Rust core, Cloudflare Durable Objects, and native Kotlin Compose widgets.",
    stack: "Flutter · Rust SQLCipher · CF Durable Objects",
  },
];

export const NAV: LinkItem[] = [
  {
    label: "Blog",
    href: "https://blog.erluxman.dev",
    hint: "Notes on code",
    external: true,
  },
  {
    label: "GitHub",
    href: "https://github.com/erluxman",
    hint: "Open source & builds",
    external: true,
  },
  {
    label: "Downloads",
    href: "https://github.com/erluxman/luxstore/releases",
    hint: "Desktop binaries in Lux Store",
    external: true,
  },
  {
    label: "Hire Me",
    href: "https://www.upwork.com/freelancers/erluxman",
    hint: "Top Rated Plus · 100% JSS",
    external: true,
  },
];
