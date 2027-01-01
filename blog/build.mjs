// Writes the finished blog, and the form for posts, into <out>/blog. The build of the whole site calls it.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { article, coverImage, front, page, SITE, TO_FORM } from './pages.js';
import { check, covers, here, library, pictures, published } from './library.mjs';

export function buildBlog(into) {
  const out = join(into, 'blog'), posts = published(library()), art = covers(), sizes = pictures();
  const trouble = posts.flatMap((p) => check(p.slug, p.source).trouble.map((t) => `posts/${p.slug}.md: ${t}`));
  if (trouble.length) throw new Error(`The blog was not built.\n${trouble.join('\n')}`);

  const write = (path, html) => { mkdirSync(join(out, path), { recursive: true }); writeFileSync(join(out, path, 'index.html'), html); };
  for (const name of ['assets', 'covers', 'media', 'feel.css', 'blog.css', 'blog.js', 'motion.css', 'motion.js', 'engine/rubber-md.css', 'art/art.css']) cpSync(join(here, name), join(out, name), { recursive: true });
  write('.', page(front(posts, art), { description: SITE.lead, path: '/blog/', head: TO_FORM }));
  for (const p of posts) write(p.slug, page(article(p.slug, p.source, { posts, sizes, covers: art }), { title: p.title, description: p.description, path: `/blog/${p.slug}/`, image: coverImage(p, art, sizes), kind: 'article' }));

  // the form: plain files, no key in them, and nothing of drafts or of the server that runs on your own computer
  for (const name of ['engine/rubber-md.js', 'art/drawings.js', 'art/kit.js', 'art/icons.js', 'pages.js', 'check.js', 'editor/editor.js', 'editor/studio.js', 'editor/editor.css', 'editor/desk-github.js', 'editor/look/index.html']) cpSync(join(here, name), join(out, name));
  cpSync(join(here, 'editor', 'index.html'), join(out, 'write', 'index.html'));
  writeFileSync(join(out, 'write', 'shelf.json'), JSON.stringify({ posts: posts.map(({ source, ...p }) => p), covers: art, sizes }));
  return posts;
}
