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
  tryPage(out); // temporary: the form against a made-up GitHub, to look at it in a browser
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
