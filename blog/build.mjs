// Writes the finished blog into dist/blog. "pnpm build" runs it after Vite.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { article, coverImage, front, page, SITE } from './pages.js';
import { check, covers, here, library, pictures, published } from './library.mjs';

const out = join(resolve(process.argv[2] || join(here, '..', 'dist')), 'blog');
const posts = published(library()), art = covers(), sizes = pictures();
const trouble = posts.flatMap((p) => check(p.slug, p.source).trouble.map((t) => `posts/${p.slug}.md: ${t}`));
if (trouble.length) { console.error(`The blog was not built.\n${trouble.join('\n')}`); process.exit(1); }

const write = (path, html) => { mkdirSync(join(out, path), { recursive: true }); writeFileSync(join(out, path, 'index.html'), html); };
for (const name of ['assets', 'covers', 'media', 'blog.css', 'blog.js', 'motion.css', 'motion.js', 'engine/rubber-md.css', 'art/art.css']) cpSync(join(here, name), join(out, name), { recursive: true });
write('.', page(front(posts, art), { description: SITE.lead, path: '/blog/' }));
for (const p of posts) write(p.slug, page(article(p.slug, p.source, { posts, sizes, covers: art }), { title: p.title, description: p.description, path: `/blog/${p.slug}/`, image: coverImage(p, art, sizes), kind: 'article' }));
console.log(`The blog is built: ${posts.length} posts.`);
