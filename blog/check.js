// What a post needs before it can go out. The build, the editor on your computer and the form on the site all ask here.
import { frontMatter, render } from './engine/rubber-md.js';
import { needsShare, shareName, validDate } from './pages.js';
import { isDrawing } from './art/drawings.js';

export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const PICTURE = /^[a-z0-9][\w-]*\.(?:webp|png|jpe?g|gif|avif)$/i;
const TAKEN = ['write', 'editor', 'assets', 'covers', 'media', 'engine', 'art']; // folders of the blog itself
/* a post without its "draft" line, as it goes out */
export const live = (source) => { const top = source.match(/^\uFEFF?---\r?\n[\s\S]*?\n---/)?.[0]; return top ? top.replace(/^draft:.*\r?\n/m, '') + source.slice(top.length) : source; };

/* the pictures in media/ that a post uses, and what is wrong with the post. "sizes" has every picture there is, by its address */
export function check(slug, source, { sizes, covers }) {
  const { meta } = frontMatter(source), { html } = render(source, { base: '/blog/posts/', sizes }), trouble = [], used = new Set(), has = (name) => Object.hasOwn(sizes, `/blog/media/${name}`);
  if (!SLUG.test(slug)) trouble.push('The address may hold only small letters, numbers and hyphens.');
  if (TAKEN.includes(slug)) trouble.push(`The address "${slug}" belongs to the blog itself. Pick another one.`);
  if (!meta.title) trouble.push('The post has no title.');
  if (!validDate(meta.date)) trouble.push('The date is missing, or is not written like 2027-01-02.');
  if (meta.cover && !/[./]/.test(meta.cover) && !isDrawing(meta.cover)) trouble.push(`There is no drawing named "${meta.cover}".`);
  const sources = [...html.matchAll(/<(?:img|source)\b[^>]*?\bsrc(?:set)?="([^"]+)"/g)].map((m) => m[1]);
  if (meta.cover && /[./]/.test(meta.cover) && !/^https?:/.test(meta.cover)) sources.push(`/blog/media/${meta.cover.split('/').pop()}`);
  for (const src of sources) {
    if (/^https?:/.test(src)) continue;
    const name = src.startsWith('/blog/media/') ? src.slice(12) : null;
    if (name && PICTURE.test(name) && has(name)) used.add(name);
    else trouble.push(`Picture not found: ${src}`);
  }
  if (needsShare(meta, covers) && has(shareName(slug))) used.add(shareName(slug));
  return { trouble, pictures: [...used] };
}
