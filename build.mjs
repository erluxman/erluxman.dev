// Writes the finished site into dist: the home page, the blog, and the form for posts. "pnpm build" runs it. It needs Node and nothing else.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildBlog } from './blog/build.mjs';
import { home } from './home/home.mjs';

const root = dirname(fileURLToPath(import.meta.url)), out = process.argv[2] ? resolve(process.argv[2]) : join(root, 'dist');
if (!process.argv[2]) rmSync(join(root, 'dist'), { recursive: true, force: true });
mkdirSync(join(out, 'home'), { recursive: true });
cpSync(join(root, 'public'), out, { recursive: true });
for (const name of ['home.css', 'home.js', 'img']) cpSync(join(root, 'home', name), join(out, 'home', name), { recursive: true });
try {
  const posts = buildBlog(out);
  writeFileSync(join(out, 'index.html'), home(posts));
  tryAll(out, posts); tryLocal(out); tryPage(out); // temporary: the form against a made-up GitHub, to look at it in a browser
  console.log(`The site is built: the home page and ${posts.length} posts.`);
} catch (error) { console.error(error.message); process.exit(1); }

import { readFileSync } from 'node:fs';
function tryPage(out) {
  const b = join(out, 'blog'), get = (f) => readFileSync(join(b, f), 'utf8');
  cpSync(join(root, 'blog', 'editor', 'pretend-github.js'), join(b, 'editor', 'pretend-github.js'));
  writeFileSync(join(b, 'editor', 'try-options.js'), `import { pretendGitHub } from './pretend-github.js';
import { keyRing } from './desk-github.js';
const KEY = 'github_pat_' + 'a1B2'.repeat(12), files = {};
for (const slug of ['unbricking-android-with-mac-and-linux', 'change-notifier']) files['blog/posts/' + slug + '.md'] = await (await fetch('/blog/try/' + slug + '.txt')).text();
const hub = pretendGitHub({ repo: 'erluxman/erluxman.dev', key: KEY, files }); globalThis.hub = hub;
const ring = keyRing(), on = new URLSearchParams(location.search).has('key'), key = { ...ring, get: () => (on ? KEY : ring.get()) };
export const options = { here: 'https://erluxman.dev', key, net: (a, m) => (a.startsWith('/') ? fetch(a, m) : hub.fetch(a, m)) };
`);
  for (const slug of ['unbricking-android-with-mac-and-linux', 'change-notifier']) { mkdirSync(join(b, 'try'), { recursive: true }); cpSync(join(root, 'blog', 'posts', slug + '.md'), join(b, 'try', slug + '.txt')); }
  writeFileSync(join(b, 'editor', 'try-editor.js'), get('editor/editor.js').replace('.connect();', ".connect((await import('./try-options.js')).options);"));
  writeFileSync(join(b, 'try', 'index.html'), get('write/index.html').replace('/blog/editor/editor.js', '/blog/editor/try-editor.js'));
}

function tryLocal(out) {
  const b = join(out, 'blog'), get = (f) => readFileSync(join(b, f), 'utf8');
  cpSync(join(root, 'blog', 'editor', 'desk-local.js'), join(b, 'editor', 'desk-local.js')); mkdirSync(join(b, 'try-local'), { recursive: true });
  const src = readFileSync(join(root, 'blog', 'posts', 'change-notifier.md'), 'utf8');
  writeFileSync(join(b, 'editor', 'try-local.js'), `const real = window.fetch, src = ${JSON.stringify(src)}; let n = 1;
window.fetch = async (a, m) => { if (!String(a).startsWith('/api/')) return real(a, m); const act = String(a).slice(5).split('?')[0];
  const shelf = await (await real('/blog/write/shelf.json')).json(), q = new URLSearchParams(String(a).split('?')[1]);
  return Response.json({ shelf, post: { source: src, version: '1' }, picture: {}, share: {}, latest: { news: true }, plan: { trouble: [], changed: ['blog/posts/change-notifier.md'], waiting: [], address: 'https://erluxman.dev/blog/change-notifier/' },
    proposal: { trouble: [], changed: ['blog/posts/change-notifier.md'], into: 'drawings', pull: null }, propose: { address: 'https://github.com/erluxman/erluxman.dev/compare/drawings...post/change-notifier', finish: true } }[act] ?? { version: String(++n), trouble: [] }); };
import('./editor.js');`);
  writeFileSync(join(b, 'try-local', 'index.html'), get('write/index.html').replace('/blog/editor/editor.js', '/blog/editor/try-local.js').replace('name="desk" content="site"', 'name="desk" content="computer"'));
}

function tryAll(out, posts) {
  const pages = ['/', '/blog/', '/blog/write/?blog=new', ...posts.map((p) => `/blog/${p.slug}/`)];
  mkdirSync(join(out, 'blog', 'try-all'), { recursive: true });
  writeFileSync(join(out, 'blog', 'try-all', 'index.html'), `<!doctype html><title>checking</title><pre id="o"></pre><script>
(async () => { const rows = []; let bad = 0;
for (const page of ${JSON.stringify(pages)}) { const f = document.createElement('iframe'); f.style.cssText = 'width:1200px;height:800px'; const errors = [];
  f.src = page; document.body.append(f); let w0 = null; const t = setInterval(() => { const w = f.contentWindow; if (w && w.location.href !== 'about:blank' && w.document !== w0) { w0 = w.document; w.addEventListener('error', (e) => errors.push(e.message || (e.target.src || e.target.href)), true); w.addEventListener('unhandledrejection', (e) => errors.push(String(e.reason))); } }, 1);
  await new Promise((r) => f.addEventListener('load', r, { once: true })); await new Promise((r) => setTimeout(r, 700)); clearInterval(t);
  const p = f.contentWindow.performance, n = p.getEntriesByType('navigation')[0], rs = p.getEntriesByType('resource'), fail = rs.filter((x) => x.responseStatus >= 400).map((x) => x.name);
  const wide = f.contentDocument.documentElement.scrollWidth - f.contentDocument.documentElement.clientWidth, broken = [...f.contentDocument.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src);
  if (errors.length || fail.length || broken.length || wide > 0) bad++;
  rows.push([page, Math.round(n.loadEventEnd) + ' ms', Math.round(rs.reduce((s, x) => s + x.encodedBodySize, n.encodedBodySize) / 1024) + ' KB', rs.length + ' files', ...errors, ...fail, ...broken, wide > 0 ? 'too wide ' + wide : ''].join('  ')); f.remove(); }
document.getElementById('o').textContent = 'finished, ' + bad + ' with trouble\\n' + rows.join('\\n'); })();
</script>`);
}
