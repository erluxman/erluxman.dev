export type LinkItem = {
  label: string;
  href: string;
  hint?: string;
  external?: boolean;
};

export const SOCIALS: LinkItem[] = [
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
];

export const NAV: LinkItem[] = [
  { label: "Blog", href: "/blog", hint: "Notes on code — coming soon" },
  ...PROJECTS,
];
