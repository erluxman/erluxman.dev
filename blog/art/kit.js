// The kit the drawings are made of: rubber tiles, pressed-in lines, icons and words, placed on a field of 1200 by 900.
// Tiles are HTML with the same rubber shadows as the rest of the blog. Lines, icons and words are SVG. Everything scales with the width of the picture.
import { escape, safeUrl } from '../engine/rubber-md.js';
import { ICONS } from './icons.js';

export const W = 1200, H = 900, INK = '#0b090a', PAPER = '#fff3e4';
// name: [the color, its deep shade, true if words on it are light]
export const PALETTE = {
  white: ['#fff8ef', '#d3ab80'], cream: ['#f5dcc2', '#c48f5a'], yellow: ['#fed000', '#c27400'], mint: ['#6dfaaa', '#17a25e'], green: ['#2fc66b', '#0f7a3a'], cyan: ['#0aedfb', '#0092ae'], sky: ['#8fd3ff', '#2b86c9'],
  blue: ['#0aa1fe', '#0650b4'], purple: ['#e091fa', '#8444c2'], pink: ['#fe49d4', '#b81291', true], coral: ['#fe6959', '#b92a22', true], orange: ['#f45d28', '#a63202', true], dark: ['#232125', '#08070a', true],
};
export const light = (color) => !!PALETTE[color]?.[2];
const ink = (color) => (light(color) ? '#fff' : INK);
const n1 = (v) => Math.round(v * 10) / 10;

/* ---------- how wide words are, so they always fit ---------- */
const WIDTHS = ";DEo\\jf8OOQ^<W=O\\EVX]\\[T[Z=BWcUS|a[eaSRea>V]MpcgYg[YV`az_[VPdP^g>^^X^YD^]>>W>|][^^HTG]XlSXOQAQW"; // Poppins 600, space to ~, in 80ths of the letter size, from 40 up
const wide = (text, weight) => [...text].reduce((sum, ch) => { const at = ch.codePointAt(0) - 32; return sum + (at >= 0 && at < 95 ? (WIDTHS.charCodeAt(at) - 40) / 80 : 0.95); }, 0) * (weight < 600 ? 0.98 : 1);
function wrap(text, size, max, weight) {
  const out = [];
  for (const word of text.split(/\s+/).filter(Boolean)) { const last = out.at(-1); if (last !== undefined && wide(`${last} ${word}`, weight) * size <= max) out[out.length - 1] = `${last} ${word}`; else out.push(word); }
  return out;
}
/* the largest size, up to "size", at which the words fit "max" in at most "lines" lines */
export function fit(text, size, max, lines = 1, weight = 600) {
  for (let z = size; ; z *= 0.96) {
    const rows = lines === 1 ? [text] : wrap(text, z, max, weight);
    if ((rows.length <= lines && rows.every((r) => wide(r, weight) * z <= max)) || z < 14) {
      if (lines === 1 || rows.length < 2) return { size: z, rows };
      let narrow = max; for (let m = max * 0.97; m > max * 0.4; m *= 0.97) { const tight = wrap(text, z, m, weight); if (tight.length > rows.length || tight.some((r) => wide(r, weight) * z > m)) break; narrow = m; } // even lines
      return { size: z, rows: wrap(text, z, narrow, weight) };
    }
  }
}

/* what someone types as a link: a web address with or without https, a mail address, or one of the posts */
export function address(typed = '') {
  const t = typed.trim(), post = t.match(/^(?:\.\/)?([\w-]+)\.md$/), url = !t ? '#' : post ? `/blog/${post[1]}/` : /^[^\s/:@]+@[^\s/:@]+\.\w+$/.test(t) ? `mailto:${t}` : /^[\w-]+(\.[\w-]+)+([/?#:]|$)/.test(t) ? `https://${t}` : safeUrl(t);
  return url === '#' ? null : url;
}
export class Draw {
  parts = []; lines = []; first = null;
  constructor(live = false) { this.live = live; } // only a live drawing has buttons that can be pressed
  /* what "fill" draws turns into one button when "url" is set. Its arrow sits on the corner of the first box, or at [x, y] */
  link(url, label, fill, at) {
    const to = this.live && address(url);
    if (!to) { fill(); return this; }
    const before = this.flush().parts; this.parts = []; this.first = null; fill(); this.flush();
    const [x, y, w, h] = this.first ?? [at[0], at[1], 0, 0], z = Math.max(46, Math.min(78, Math.min(w, h) * 0.3)), [cx, cy] = at ?? [x + w - z * 0.2, y + z * 0.2];
    this.dot(cx, cy, z / 2, 'dark', 6).raise(cx - z * 0.31, cy - z * 0.3, z * 0.62, 'arrow-up-right', 2.8).flush();
    this.parts = [...before, `<a class="tap" href="${escape(to)}" aria-label="${escape(label)}" style="transform-origin:${n1((x + w / 2) / 12)}% ${n1((y + h / 2) / 9)}%">${this.parts.join('')}</a>`]; return this;
  }
  add(svg) { this.lines.push(svg); return this; }
  flush() { if (this.lines.length) this.parts.push(`<svg class="w" viewBox="0 0 ${W} ${H}" aria-hidden="true">${this.lines.join('')}</svg>`); this.lines = []; return this; }
  box(x, y, w, h, color, r, k, inner = '') { // r: one corner size, or four
    this.first ??= [x, y, w, h];
    const small = Math.min(w, h), round = [].concat(r ?? small * 0.19).map((v) => `calc(${n1(v)}*var(--u))`).join(' ');
    this.flush().parts.push(`<div class="R ${color}" style="left:${n1(x / 12)}%;top:${n1(y / 9)}%;width:${n1(w / 12)}%;height:${n1(h / 9)}%;border-radius:${round};--k:calc(${n1(k ?? Math.max(6, Math.min(18, small * 0.055)))}*var(--u))">${inner}</div>`);
    return this;
  }
  dot(cx, cy, r, color, k = 7) { return this.box(cx - r, cy - r, 2 * r, 2 * r, color, r, k); }
  flat(x, y, w, h, color, r = 0, more = '') { return this.add(`<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" fill="${color}"${more}/>`); }
  well(x, y, w, h, color, deep, r = 20) { // pressed into what lies under it
    return this.flat(x, y + 2.5, w, h, '#fff', r, ' opacity=".6"').flat(x, y, w, h, deep, r).flat(x + 1.5, y + 7, w - 3, h - 7, color, r - 2);
  }
  groove(d, w, color = '#e6cdb4', deep = '#a97b4c', dash = '') { // a line pressed into the card
    const q = `fill="none" stroke-linecap="round" stroke-linejoin="round"${dash && ` stroke-dasharray="${dash}"`}`;
    return this.add(`<path d="${d}" ${q} transform="translate(0 2)" stroke="#fff" stroke-opacity=".5" stroke-width="${w}"/><path d="${d}" ${q} stroke="${deep}" stroke-width="${w}"/><path d="${d}" ${q} transform="translate(0 ${n1(w * 0.16)})" stroke="${color}" stroke-width="${n1(w * 0.72)}"/>`);
  }
  bend(x1, y1, x2, y2, w = 20) { const m = (x1 + x2) / 2; return this.groove(`M${x1} ${y1} C${m} ${y1} ${m} ${y2} ${x2} ${y2}`, w); }
  press(x, y, z, name, weight = 2.1) { // black rubber line in a thin groove
    const g = ICONS[name][0], u = z / 24, o = Math.max(1, 1.5 * z / 190), put = (dy, more) => `<g transform="translate(${n1(x)} ${n1(y + dy)}) scale(${u.toFixed(4)})" fill="none" stroke-linecap="round" stroke-linejoin="round" ${more}>${g}</g>`;
    return this.add(put(-o * 1.1, `stroke="#280c14" stroke-opacity=".46" stroke-width="${weight + 0.1}"`) + put(o * 1.35, `stroke="#fff" stroke-opacity=".66" stroke-width="${weight + 0.08}"`) + put(0, `stroke="${INK}" stroke-width="${weight}"`));
  }
  raise(x, y, z, name, weight = 2.2, side = '#bf8450') { // a thick cream line standing on the card
    const g = ICONS[name][0], u = z / 24, q = z / 260, put = (dx, dy, more) => `<g transform="translate(${n1(x + dx)} ${n1(y + dy)}) scale(${u.toFixed(4)})" fill="none" stroke-linecap="round" stroke-linejoin="round" ${more}>${g}</g>`;
    return this.add(put(2 * q, 7 * q, `stroke="#541000" stroke-opacity=".3" stroke-width="${weight + 0.5}"`) + put(1.2 * q, 4 * q, `stroke="#541000" stroke-opacity=".55" stroke-width="${weight + 0.15}"`)
      + put(0, 0, `stroke="${side}" stroke-width="${weight}"`) + put(-0.7 * q, -1.9 * q, `stroke="#ecd0ae" stroke-width="${n1(weight * 0.9 * 10) / 10}"`) + put(-1.5 * q, -3.75 * q, `stroke="#fff6ec" stroke-width="${(weight - 0.7).toFixed(2)}"`));
  }
  /* an icon that suits the color it stands on: black on bright colors, cream on deep ones */
  icon(x, y, z, name, on, weight) { return light(on) || on === 'green' ? this.raise(x, y, z, name, weight ?? 2.2, on === 'green' ? '#0f7a3a' : on === 'coral' ? '#b92a22' : undefined) : this.press(x, y, z, name, weight ?? 2.1); }
  tile(x, y, z, color, name, weight, share = 0.62) { const q = z * share; return this.box(x, y, z, z, color, z * 0.24, Math.max(7, Math.min(16, z * 0.07))).icon(x + (z - q) / 2, y + (z - q) / 2 - z * 0.01, q, name, color, weight); }
  row(x, y, text, size, color, at, weight) { return text ? this.add(`<text x="${n1(x)}" y="${n1(y)}" font-size="${n1(size)}" font-weight="${weight}" fill="${color}" text-anchor="${at}">${escape(text)}</text>`) : this; }
  /* one line, y is its foot */
  text(x, y, text, size, { on, color = ink(on), at = 'start', max = 1e4, weight = 600 } = {}) { return this.row(x, y, text, fit(text, size, max, 1, weight).size, color, at, weight); }
  /* up to "lines" lines around the middle y */
  words(x, y, text, size, { on, color = ink(on), at = 'middle', max = 1e4, lines = 2, weight = 600, lead = 1.14 } = {}) {
    const f = fit(text, size, max, lines, weight), step = f.size * lead;
    f.rows.forEach((r, n) => this.row(x, y + f.size * 0.35 + (n - (f.rows.length - 1) / 2) * step, r, f.size, color, at, weight)); return this;
  }
  html() { return `<div class="scene">${this.flush().parts.join('')}</div>`; }
}
