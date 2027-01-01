# erluxman.dev

Personal site of **Laxman Bhattarai** (erluxman) — the minimal hub linking to
projects, socials, and a [markdown blog](blog/README.md) at `/blog`.

- **Stack:** Vite + React 19 + TypeScript + Tailwind CSS v4
- **Hosting:** Cloudflare Pages (project `erluxman-dev`), deployed via Wrangler
- **CI/CD:** GitHub Actions — PRs get preview deploys, `main` deploys to production

## Develop

```bash
pnpm install
pnpm dev            # http://localhost:5173
```

## Write a post

```bash
pnpm write          # opens the editor at http://localhost:4321
```

Publish from there. [How the blog works](blog/README.md).

## Build & verify

```bash
pnpm lint
pnpm test           # the blog and its editor
pnpm build
pnpm preview:local
```

## Deploy

```bash
pnpm deploy         # production (needs `wrangler login` or CLOUDFLARE_API_TOKEN)
pnpm deploy:preview # preview channel
```

Secrets are never committed — local deploys use `wrangler login` (OAuth); CI uses
`CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` GitHub secrets.
