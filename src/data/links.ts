export type LinkItem = {
  label: string;
  href: string;
  hint?: string;
  external?: boolean;
  accent?: boolean;
};

export const SOCIALS: LinkItem[] = [
  {
    label: "Hire me on Upwork",
    href: "https://www.upwork.com/freelancers/erluxman",
    external: true,
    accent: true,
  },
  { label: "GitHub", href: "https://github.com/erluxman", external: true },
  { label: "Twitter", href: "https://twitter.com/erluxman", external: true },
  {
    label: "Stack Overflow",
    href: "https://stackoverflow.com/users/story/erluxman",
    external: true,
  },
];

export const PROJECTS: LinkItem[] = [
  {
    label: "System Design Sandbox",
    href: "https://systemdesign.erluxman.dev",
    hint: "Build a system, break it, watch it respond",
    external: true,
  },
  {
    label: "Bridza",
    href: "https://bridza.erluxman.dev",
    hint: "AI automation flow management",
    external: true,
  },
  {
    label: "GitCrystal",
    href: "https://gitcrystal.erluxman.dev",
    hint: "Git history as a living graph",
    external: true,
  },
  {
    label: "Tempo",
    href: "https://calendar.erluxman.dev",
    hint: "Calendar & scheduling, minus the back-and-forth",
    external: true,
  },
];

export const NAV: LinkItem[] = [
  {
    label: "Blog",
    href: "https://blog.erluxman.dev",
    hint: "Notes on code",
    external: true,
  },
  ...PROJECTS,
];
