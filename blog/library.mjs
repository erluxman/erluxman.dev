// Reads the posts and pictures from disk. The build and the editor both use it, so both show the same thing.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from './engine/rubber-md.js';
import { check as checked, PICTURE } from './check.js';

export const here = dirname(fileURLToPath(import.meta.url));
export const covers = () => JSON.parse(readFileSync(join(here, 'covers.json'), 'utf8'));
export const postFile = (slug) => join(here, 'posts', `${slug}.md`);

// width and height from the first bytes of a picture, so a page doesn't jump while it loads
function size(file) {
  const b = readFileSync(file);
  if (b.toString('ascii', 1, 4) === 'PNG') return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b.toString('ascii', 0, 3) === 'GIF') return { w: b.readUInt16LE(6), h: b.readUInt16LE(8) };
  if (b.toString('ascii', 8, 12) === 'WEBP') {
    const kind = b.toString('ascii', 12, 16);
    if (kind === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
    if (kind === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
    if (kind === 'VP8L') { const v = b.readUInt32LE(21); return { w: (v & 0x3fff) + 1, h: ((v >> 14) & 0x3fff) + 1 }; }
  }
  if (b[0] === 0xff && b[1] === 0xd8) for (let i = 2; i + 9 < b.length;) {
    const mark = b[i + 1];
    if (mark >= 0xc0 && mark <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mark)) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  return {};
}
const known = new Map(); // a picture is measured again only when it changed
function measure(file) {
  const { mtimeMs } = statSync(file), old = known.get(file);
  if (old?.mtimeMs === mtimeMs) return old.size;
  const now = size(file); known.set(file, { mtimeMs, size: now }); return now;
}
/* every picture in media/, by the address it has on the site */
export function pictures() {
  const names = readdirSync(join(here, 'media')).filter((n) => PICTURE.test(n)), all = new Set(names), sizes = {};
  for (const name of names) {
    const still = name.replace(/\.(webp|gif)$/, '-still.webp');
    sizes[`/blog/media/${name}`] = { ...measure(join(here, 'media', name)), ...(still !== name && all.has(still) ? { still: `/blog/media/${still}` } : {}) };
  }
  return sizes;
}

/* a post checked against the pictures on disk */
export const check = (slug, source) => checked(slug, source, { sizes: pictures(), covers: covers() });

/* all posts, newest first */
export function library() {
  return readdirSync(join(here, 'posts')).filter((f) => f.endsWith('.md')).map((file) => {
    const slug = file.slice(0, -3), source = readFileSync(postFile(slug), 'utf8'), { meta, minutes } = render(source);
    return { slug, minutes, source, ...meta, title: meta.title || slug, draft: meta.draft === 'true' };
  }).sort((a, b) => ((a.date || '') < (b.date || '') ? 1 : (a.date || '') > (b.date || '') ? -1 : a.title.localeCompare(b.title)));
}
export const published = (posts) => posts.filter((p) => !p.draft);
