// The last step of the build, for speed: styles go into the page itself, so it shows after one trip to the server,
// and every picture and font gets its fingerprint in the address (?v=...), so browsers may keep it for a year.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const FILES = /(?<!erluxman\.dev)\/(?:home\/img|blog\/(?:assets|covers|media))\/[\w.-]+\.(?:webp|png|jpe?g|gif|avif|svg|woff2)/g;

export function finish(out) {
  const marks = new Map(), sheets = new Map();
  const mark = (path) => {
    if (!marks.has(path)) marks.set(path, existsSync(join(out, path)) ? `${path}?v=${createHash('sha256').update(readFileSync(join(out, path))).digest('hex').slice(0, 8)}` : path);
    return marks.get(path);
  };
  const sheet = (path) => {
    if (!sheets.has(path)) sheets.set(path, readFileSync(join(out, path), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n+/g, '\n').trim());
    return sheets.get(path);
  };
  const pages = readdirSync(out, { recursive: true }).filter((f) => f.endsWith('index.html') && !/^blog[\\/](write|editor)[\\/]/.test(f));
  for (const name of pages) {
    const html = readFileSync(join(out, name), 'utf8');
    writeFileSync(join(out, name), html.replace(/(?:<link rel="stylesheet" href="\/[^"]+">)+/, (links) => `<style>${[...links.matchAll(/href="([^"]+)"/g)].map(([, path]) => sheet(path)).join('\n')}</style>`).replace(FILES, mark));
  }
  return pages.length;
}
