// The pages around the posts: the front page, a post, and the frame they share. Plain functions that return HTML, used by the build and by the editor.
import { render, icon, escape, COLORS } from './engine/rubber-md.js';
import { art, changed, isDrawing } from './art/drawings.js';

export const SITE = {
  address: 'https://erluxman.dev',
  repository: 'erluxman/erluxman.dev',
  name: 'Laxman Bhattarai',
  about: 'Mobile engineer in Kathmandu. I build apps in Flutter and native Android.',
  hire: 'https://www.upwork.com/freelancers/erluxman',
  title: 'Notes on building apps',
  lead: 'Android, Flutter & Kotlin, including the full “100 Days of Flutter” series.',
  // what other sites show beside a link to a page without a picture of its own: one for a series, and one for all the rest
  share: '/home/img/share.jpg',
  seriesShare: { '100 Days of Flutter': '/blog/covers/awesome-flutter-tips-share.jpg' },
};
const MONTHS = 'January February March April May June July August September October November December'.split(' ');
export const validDate = (iso) => /^\d{4}-\d{2}-\d{2}$/.test(iso || '') && !Number.isNaN(Date.parse(iso));
const date = (iso) => { if (!validDate(iso)) return ''; const [y, m, d] = iso.split('-').map(Number); return `${MONTHS[m - 1]} ${d}, ${y}`; };
const meta = (p) => [date(p.date), `${p.minutes} min read`].filter(Boolean).join(' · ');
const words = (t = '') => escape(t).replace(/`([^`]+)`/g, '$1');
const url = (slug) => `/blog/${slug}/`;

// A post's picture: a drawing from art/drawings.js, a picture file, or, without a "cover" line, a rubber tile with a word of the title.
// Seven drawings also have a finished picture in covers.json, and "share" is that picture for the card other sites show beside a link. A post shows that one until it changes a value.
export function cover(p, covers, live, first = live) {
  const c = finished(p, covers);
  if (c) return `<div class="art" role="img" aria-label="${escape(c.alt)}"><img src="${escape(c.src)}" srcset="${escape(c.src.replace('.webp', '-s.webp'))} 640w, ${escape(c.src)} 1200w" sizes="(max-width:720px) 94vw, ${live ? '1100px' : '560px'}" alt="" width="1200" height="900" decoding="async"${first ? ' fetchpriority="high"' : ' loading="lazy"'}>${c.words}</div>`;
  if (isDrawing(p.cover)) return art(p, live);
  if (p.cover && /[./]/.test(p.cover)) return `<div class="R dark photo"><img src="${escape(picture(p.cover))}" alt="" decoding="async"></div>`;
  const title = p.title || 'Untitled', word = title.split(/\s+/).find((w) => w.length > 3) || title;
  return `<div class="R ${COLORS[[...title].reduce((n, ch) => n + ch.charCodeAt(0), 0) % COLORS.length]} tile" aria-hidden="true"><span class="R white">${escape(word.replace(/[^\p{L}\p{N}+#]/gu, ''))}</span></div>`;
}
const finished = (p, covers) => (Object.hasOwn(covers, p.cover ?? '') && !changed(p) ? covers[p.cover] : null);
const picture = (src) => (/^(https?:|\/)/.test(src) ? src : `/blog/media/${src.split('/').pop()}`);

const card = (p, covers) => `<article class="post">${cover(p, covers)}<p class="meta">${meta(p)}</p><h3><a href="${url(p.slug)}">${words(p.title)}</a></h3>${p.description ? `<p class="dek">${words(p.description)}</p>` : ''}</article>`;
const label = (p) => (p.title.match(/\d+(?:\s*[-–]\s*\d+)?/) || [p.title])[0].replace('-', '–');

/* posts come newest first, drafts left out */
export function front(posts, covers) {
  if (!posts.length) return `<div class="wrap bhead"><h1>${SITE.title}</h1><p class="lead">The first post is on its way.</p></div>`;
  const [newest, ...rest] = posts, series = [...new Set(rest.map((p) => p.series).filter(Boolean))], single = rest.filter((p) => !p.series);
  const row = (name) => {
    const part = rest.filter((p) => p.series === name).reverse();
    return `<section class="wrap"><h2>${words(name)}</h2><p class="sub">${part.length} posts, from ${date(part[0].date)} to ${date(part.at(-1).date)}. Press a key to open one.</p><div class="keys">${part.map((p, n) => `<a class="R ${['blue', 'cyan', 'sky'][(n * 2 + Math.floor(n / 5)) % 3]} key" href="${url(p.slug)}" aria-label="${escape(p.title)}">${escape(label(p))}</a>`).join('')}</div></section>`;
  };
  return `<div class="wrap bhead"><h1>${SITE.title}</h1><p class="lead">${escape(SITE.lead)}</p></div>
<div class="wrap"><article class="R white feat"><div class="cell">${cover(newest, covers, false, true)}</div><div><p class="meta">Newest, ${meta(newest)}</p><h2><a href="${url(newest.slug)}">${words(newest.title)}</a></h2><p class="dek">${words(newest.description)}</p><a class="R dark btn" href="${url(newest.slug)}" aria-hidden="true" tabindex="-1">Read it${icon('arrow-right')}</a></div></article></div>
${series.map(row).join('\n')}
${single.length ? `<section class="wrap"><h2>Everything else</h2><div class="two">${single.map((p) => card(p, covers)).join('')}</div></section>` : ''}`;
}

export function article(slug, source, { posts, sizes, covers }) {
  const link = (to) => (/^[\w-]+\.md$/.test(to.replace(/^\.\//, '')) ? url(to.replace(/^\.\/|\.md$/g, '')) : to);
  const { meta: m, html, tips, minutes } = render(source, { base: '/blog/posts/', sizes, link }), p = { slug, minutes, ...m };
  const mates = p.series ? posts.filter((q) => q.series === p.series).reverse() : [], n = mates.findIndex((q) => q.slug === slug);
  const go = (q, back) => (q ? `<a class="R ${back ? 'white' : 'cyan'} btn" href="${url(q.slug)}">${back ? icon('arrow-left') : ''}${words(q.title)}${back ? '' : icon('arrow-right')}</a>` : '');
  const single = posts.filter((q) => !q.series), from = Math.max(0, single.findIndex((q) => q.slug === slug));
  const next = [...single.slice(from), ...single].filter((q, i, all) => q.slug !== slug && all.indexOf(q) === i).slice(0, 2);
  return `<article class="wrap read"><p class="back"><a href="/blog/">${icon('arrow-left')}All posts</a></p>
<div class="ah"><p class="meta">${meta(p)}</p><h1>${words(p.title || 'Untitled')}</h1>${p.description ? `<p class="lead">${words(p.description)}</p>` : ''}</div>
${tips.length > 1 && !p.cover ? '' : `<div class="hero-art">${cover(p, covers, true)}</div>`}
<div class="rubber">${html}</div>
${mates.length > 1 ? `<nav class="pager" aria-label="More in this series">${go(n > 0 ? mates[n - 1] : null, true)}${go(n >= 0 ? mates[n + 1] : null)}</nav>` : ''}
<aside class="R dark author"><span class="R white me-big"><img src="/blog/assets/me.webp" alt="" width="360" height="360"></span><div><p class="nm">${SITE.name}</p><p>${SITE.about}</p></div><a class="R white btn" href="${SITE.hire}">Hire on Upwork${icon('arrow-up-right')}</a></aside></article>
${p.series || !next.length ? '' : `<section class="wrap nxt"><h2>Read next</h2><div class="two">${next.map((q) => card(q, covers)).join('')}</div></section>`}`;
}

/* /blog/?blog=new opens the form for a new post, and /blog/?blog=<address> opens that post in it */
export const TO_FORM = '<script>if(/[?&]blog=/.test(location.search))location.replace("/blog/write/"+location.search)</script>';

/* the whole page around "body" */
export function page(body, { title, description = '', path, image = SITE.share, kind = 'website', head = '' }) {
  const full = title ? `${title} | ${SITE.name}` : `Blog | ${SITE.name}`, e = escape;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(full)}</title>
<meta name="description" content="${e(description)}">
<link rel="canonical" href="${SITE.address}${e(path)}">
<meta property="og:title" content="${e(title || SITE.title)}"><meta property="og:description" content="${e(description)}"><meta property="og:type" content="${kind}"><meta property="og:url" content="${SITE.address}${e(path)}"><meta property="og:image" content="${e(/^https?:/.test(image) ? image : SITE.address + image)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:creator" content="@erluxman">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="preload" href="/blog/assets/poppins-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/blog/feel.css"><link rel="stylesheet" href="/blog/engine/rubber-md.css"><link rel="stylesheet" href="/blog/blog.css"><link rel="stylesheet" href="/blog/art/art.css"><link rel="stylesheet" href="/blog/motion.css"><link rel="modulepreload" href="/blog/motion.js">${head}
</head>
<body>
<a class="skip" href="#main">Skip to the post</a>
<header class="wrap top"><a class="brand" href="/" aria-label="${SITE.name}, home"><span class="R white me-small"><img src="/blog/assets/me-small.webp" alt="" width="132" height="132"></span><b>${SITE.name}</b></a><nav aria-label="Main"><a href="/">Home</a><a href="/blog/">Blog</a></nav><a class="R white btn hire" href="${SITE.hire}">Hire on Upwork</a></header>
<main id="main">${body}</main>
<footer class="wrap foot"><a href="/">Home</a><a href="/blog/">Blog</a><a href="${SITE.hire}">Upwork</a><a href="https://github.com/erluxman">GitHub</a><a href="https://x.com/erluxman">X</a><span>${SITE.name}, erluxman</span></footer>
<script type="module" src="/blog/blog.js"></script>
</body>
</html>
`;
}
// The picture that other sites show beside a link. The editor saves one for a drawing when the post is saved.
export const shareName = (slug) => `${slug}-share.webp`;
export const needsShare = (p, covers) => isDrawing(p.cover) && !finished(p, covers);
export const coverImage = (p, covers, sizes) => finished(p, covers)?.share ?? (needsShare(p, covers) ? (sizes[`/blog/media/${shareName(p.slug)}`] ? `/blog/media/${shareName(p.slug)}` : null) : p.cover && /[./]/.test(p.cover) ? picture(p.cover) : null) ?? SITE.seriesShare[p.series] ?? SITE.share;
