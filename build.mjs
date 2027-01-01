// Writes the finished site into dist: the home page, the blog, and the form for posts. "pnpm build" runs it. It needs Node and nothing else.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildBlog } from './blog/build.mjs';
import { finish } from './finish.mjs';
import { home, work } from './home/home.mjs';

const root = dirname(fileURLToPath(import.meta.url)), out = process.argv[2] ? resolve(process.argv[2]) : join(root, 'dist');
if (!process.argv[2]) rmSync(join(root, 'dist'), { recursive: true, force: true });
mkdirSync(join(out, 'home'), { recursive: true });
cpSync(join(root, 'public'), out, { recursive: true });
for (const name of ['home.css', 'home.js', 'img']) cpSync(join(root, 'home', name), join(out, 'home', name), { recursive: true });
try {
  const posts = buildBlog(out);
  writeFileSync(join(out, 'index.html'), home(posts));
  mkdirSync(join(out, 'work'), { recursive: true }); writeFileSync(join(out, 'work', 'index.html'), work());
  finish(out);
  console.log(`The site is built: the home page and ${posts.length} posts.`);
} catch (error) { console.error(error.message); process.exit(1); }
