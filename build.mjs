// Writes the finished site into dist: the home page, the blog, and the form for posts. "pnpm build" runs it. It needs Node and nothing else.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildBlog } from './blog/build.mjs';
import { SITE } from './blog/pages.js';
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
  // for search engines, and for AI tools that read the site
  const pages = ['/', '/work/', '/blog/', ...posts.map((p) => `/blog/${p.slug}/`)].map((path) => SITE.address + path);
  writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.address}/sitemap.xml\n`);
  writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((url) => `<url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`);
  writeFileSync(join(out, 'llms.txt'), `# ${SITE.name}\n\n> ${SITE.about}\n\n## Pages\n\n- [Home](${SITE.address}/): work, reviews and contact\n- [All projects](${SITE.address}/work/): every project, with a link to each\n- [Blog](${SITE.address}/blog/): ${SITE.lead}\n`);
  finish(out);
  console.log(`The site is built: the home page and ${posts.length} posts.`);
} catch (error) { console.error(error.message); process.exit(1); }
