# erluxman.dev

Personal site of **Laxman Bhattarai** (erluxman): the home page, a
[markdown blog](blog/README.md) at `/blog/`, and a form for new posts.

- **Stack:** plain HTML, CSS and JavaScript, put together by a few Node scripts. The site itself has no dependencies.
- **Hosting:** Cloudflare Pages (project `erluxman-dev`), deployed via Wrangler
- **CI/CD:** GitHub Actions — PRs get preview deploys, `main` deploys to production

## See it on your computer

```bash
node blog/editor/server.mjs
```

It needs Node and nothing else, no `pnpm install`. The home page is at http://localhost:4321/,
the blog at http://localhost:4321/blog/ and a new post at http://localhost:4321/blog/?blog=new.
`pnpm dev` does the same.

## Change the home page

What the page says stands at the top of [`home/home.mjs`](home/home.mjs): your numbers, apps and reviews.
A line left empty is left off the page. Fill in these when you have them, and restart the command above to see them:

- `EMAIL` and `PHONE`: how people reach you. Write them backwards, so that simple address collectors don't find them.
- `screen` of an app: a real screen of it in `home/img/`, and where it comes from.
- `mine` of an app: what you built in it.
- `by` and `photo` of a review: the client's name and picture (a square one, in `home/img/`).

The home page shows the strongest work, and http://localhost:4321/work/ shows every project.
The drawings are in `home/img/`, and the words on them in `home/drawings.json`.
A drawing has a small copy for phones, `<name>-s.webp`, 640 pixels wide.

## Write a post

Open `/blog/?blog=new`, on the site or on your computer. [How it works, and how to connect it once](blog/README.md).

## Check and build

```bash
pnpm install        # only for the code checks and for deploying by hand
pnpm lint
pnpm test           # the site, the form, and sending a post to a made-up GitHub
pnpm build          # writes dist/
```

## Deploy

```bash
pnpm deploy         # production (needs `wrangler login` or CLOUDFLARE_API_TOKEN)
pnpm deploy:preview # preview channel
```

Secrets are never committed — local deploys use `wrangler login` (OAuth); CI uses
`CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` GitHub secrets.
