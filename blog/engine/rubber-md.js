// rubber-md: turns plain markdown into the matte rubber look.
// No dependencies. Works in a browser and in Node. Use it with rubber-md.css:
//   import { render } from './rubber-md.js'
//   const post = render(markdownText, { base: '/blog/posts/' })  // { meta, html, tips, minutes }
//   element.innerHTML = post.html                                // element has class "rubber"
// Everything in the markdown is escaped, so a post can't put code of its own on the page.

const ICONS = {
  'arrow-up-right': '<path d="M7 7h10v10" /> <path d="M7 17 17 7" />',
  'arrow-right': '<path d="M5 12h14" /> <path d="m12 5 7 7-7 7" />',
  'arrow-left': '<path d="m12 19-7-7 7-7" /> <path d="M19 12H5" />',
  'triangle-alert': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /> <path d="M12 9v4" /> <path d="M12 17h.01" />',
  'info': '<circle cx="12" cy="12" r="10" /> <path d="M12 16v-4" /> <path d="M12 8h.01" />',
  'lightbulb': '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" /> <path d="M9 18h6" /> <path d="M10 22h4" />',
  'megaphone': '<path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" /> <path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14" /> <path d="M8 6v8" />',
  'check': '<path d="M20 6 9 17l-5-5" />',
  'copy': '<rect width="14" height="14" x="8" y="8" rx="2" ry="2" /> <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />'
};
export const icon = (name) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;
export const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const slugify = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

// The rubber colors that lists, numbers and quotes take in turn
export const COLORS = ['blue', 'cyan', 'yellow', 'mint', 'purple'];
const turn = (n) => COLORS[n % COLORS.length];

// GitHub's alerts: > [!NOTE], [!TIP], [!IMPORTANT], [!WARNING], [!CAUTION]
const ALERTS = { NOTE: ['cyan', 'info'], TIP: ['mint', 'lightbulb'], IMPORTANT: ['purple', 'megaphone'], WARNING: ['yellow', 'triangle-alert'], CAUTION: ['coral', 'triangle-alert'] };

/* ---------- the lines between --- at the top of a post: title, date, description, cover, series ---------- */
export function frontMatter(source) {
  const text = source.replace(/^\uFEFF|\u0000/g, '').replace(/\r\n?/g, '\n');
  const found = text.match(/^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
  const meta = {};
  if (!found) return { meta, body: text };
  for (const line of found[1].split('\n')) {
    const pair = line.match(/^([\w-]+):\s*(.*)$/);
    if (pair) meta[pair[1]] = pair[2].trim().replace(/^(["'])(.*)\1$/, '$2');
  }
  return { meta, body: text.slice(found[0].length) };
}

/* ---------- words: bold, italic, code, links ---------- */
export const safeUrl = (url) => (/^(https?:|mailto:|tel:|#|\.{0,2}\/|[\w.-]+(\/|$))/i.test(url) && !/^(javascript|data|vbscript):/i.test(url) ? url : '#');

function inline(text, ctx) {
  const kept = [];
  const keep = (html) => `\u0000${kept.push(html) - 1}\u0000`;
  let t = text
    .replace(/\\([\\`*_{}[\]()#+\-.!|>~])/g, (_, c) => keep(escape(c)))
    .replace(/(`+)([\s\S]+?)\1(?!`)/g, (_, __, code) => keep(`<code>${escape(code.trim())}</code>`))
    .replace(/<br\s*\/?>/gi, () => keep('<br>'))
    .replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (_, alt, src) => keep(`<img class="glyph" src="${escape(at(src, ctx))}" alt="${escape(alt)}">`))
    .replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (_, label, url) => keep(`<a href="${escape(ctx.link(safeUrl(url)))}">`) + label + keep('</a>'))
    .replace(/<(https?:[^>\s]+)>/g, (_, url) => keep(`<a href="${escape(url)}">${escape(url)}</a>`))
    .replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,;:!?])/g, (_, before, url) => before + keep(`<a href="${escape(url)}">${escape(url)}</a>`));
  t = escape(t)
    .replace(/(\*\*\*|___)(?=\S)([\s\S]+?\S|\S)\1/g, '<strong><em>$2</em></strong>')
    .replace(/(\*\*|__)(?=\S)([\s\S]+?\S|\S)\1/g, '<strong>$2</strong>')
    .replace(/(^|[^\w*])\*(?=\S)([^*]*[^\s*])\*(?![\w*])/g, '$1<em>$2</em>')
    .replace(/(^|[^\w_])_(?=\S)([^_]*[^\s_])_(?![\w_])/g, '$1<em>$2</em>')
    .replace(/~~(?=\S)([\s\S]+?)~~/g, '<del>$1</del>');
  while (/\u0000\d+\u0000/.test(t)) t = t.replace(/\u0000(\d+)\u0000/g, (_, n) => kept[n]);
  return t;
}

/* A rubber card with exactly one link in it turns into one big button for that link */
const press = (html) => ((html.match(/<a /g) || []).length === 1 && !/<button|<pre/.test(html) ? html.replace('class="R ', 'class="R press ').replace('<a ', '<a class="over" ').replace(/(<\/\w+>)$/, `${icon('arrow-up-right').replace('"i"', '"i out"')}$1`) : html);

/* ---------- pictures, in a rubber frame ---------- */
const at = (src, ctx) => {
  if (/^(https?:|data:image\/|\/)/i.test(src)) return src;
  const parts = (ctx.base + src).split('/'), out = [];
  for (const p of parts) if (p === '..' && out.length && out.at(-1) !== '..') out.pop(); else if (p !== '.') out.push(p);
  return out.join('/');
};
const IMAGE = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g;
const LINKED = /\[(!\[[^\]]*\]\([^)\s{}]+(?:\s+"[^"]*")?\))\]\(([^)\s{}]+)\)/g; // a picture that is a link: [![what it shows](picture.webp)](https://...)

function picture([, alt, src, caption], ctx, to) {
  const url = at(src, ctx), size = ctx.sizes[url];
  const tall = size && size.h > size.w * 1.25;
  const attrs = size ? ` width="${size.w}" height="${size.h}"` : '';
  const still = size && size.still ? `<source srcset="${escape(size.still)}" media="(prefers-reduced-motion:reduce)">` : '';
  const width = size && !tall ? ` style="max-width:${size.w + 28}px"` : '';
  const shot = `<picture>${still}<img src="${escape(url)}" alt="${escape(alt)}"${attrs} loading="lazy" decoding="async"></picture>`;
  return `<figure class="R ${to ? 'press ' : ''}${tall ? 'white tall' : 'dark'} frame"${width}>${to ? `<a class="over" href="${escape(ctx.link(safeUrl(to)))}">${shot}</a>` : shot}${caption ? `<figcaption>${inline(caption, ctx)}</figcaption>` : ''}</figure>`;
}

/* ---------- code, on dark rubber ---------- */
const WORDS = new Set('abstract and as assert async await break case catch class const continue data def default defer do elif else enum export extends extension factory false final finally fn for from fun func function get go if impl implements import in interface is lambda late let match mixin mod module mut new nil none not null object on or override package part pass private pub public return self set static struct super suspend switch synchronized this throw trait true try type typedef typeof undefined until use val var void when where while with yield'.split(' '));
const TOKENS = /(\/\*[\s\S]*?\*\/|(?<![:\w])\/\/[^\n]*|(?<=^|\s)#(?![\w-]*[({])[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|(\b[A-Z]\w*\b)|(\b[a-z]+\b)|(\b\d+(?:\.\d+)?\b)/g;
const PLAIN = new Set(['', 'text', 'txt', 'output', 'console', 'sh', 'bash', 'shell', 'zsh', 'plain']);

export function paint(code) {
  let out = '', end = 0;
  for (const m of code.matchAll(TOKENS)) {
    const kind = m[1] ? 'cm' : m[2] ? 'st' : m[3] ? 'ty' : m[4] ? (WORDS.has(m[4]) ? 'kw' : '') : 'nu';
    if (!kind) continue;
    out += escape(code.slice(end, m.index)) + `<span class="${kind}">${escape(m[0])}</span>`;
    end = m.index + m[0].length;
  }
  return out + escape(code.slice(end));
}
function codeBlock(code, lang = '') {
  const lines = code.replace(/\t/g, '    ').replace(/^\n+|\s+$/g, '').split('\n');
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length), 99);
  const text = lines.map((l) => l.slice(indent).trimEnd()).join('\n');
  return `<div class="R dark code"><button class="copy" type="button" aria-label="Copy this code">${icon('copy')}</button><pre tabindex="0"><code>${PLAIN.has(lang.toLowerCase()) ? escape(text) : paint(text)}</code></pre></div>`;
}

/* ---------- lists ---------- */
const MARK = /^( {0,3})([-*+]|\d{1,4}[.)])( +|$)(.*)$/;

function list(lines, start, ctx) {
  const first = lines[start].match(MARK), ordered = /\d/.test(first[2]);
  const items = [];
  let i = start, loose = false;
  while (i < lines.length) {
    const m = lines[i].match(MARK);
    if (!m || /\d/.test(m[2]) !== ordered || /^ {0,3}([-*_])( *\1){2,}\s*$/.test(lines[i])) break;
    const inset = m[1].length + m[2].length + 1, item = [m[4]];
    for (i++; i < lines.length; i++) {
      const line = lines[i], pad = line.match(/^ */)[0].length;
      if (!line.trim()) {
        let next = i;
        while (next < lines.length && !lines[next].trim()) next++;
        if (next < lines.length && lines[next].match(/^ */)[0].length >= Math.min(inset, 2)) { item.push(''); loose = true; continue; }
        break;
      }
      if (pad >= Math.min(inset, 2)) item.push(line.slice(Math.min(pad, inset)));
      else if (MARK.test(line) || /^ {0,3}(```|~~~|#{1,6} |>)/.test(line)) break;
      else item.push(line);
    }
    items.push(item);
    let next = i;
    while (next < lines.length && !lines[next].trim()) next++;
    if (next < lines.length && MARK.test(lines[next]) && /\d/.test(lines[next].match(MARK)[2]) === ordered) i = next; else break;
  }
  const from = ordered ? parseInt(first[2], 10) : 1;
  const plain = items.every((it) => it.filter((l) => l.trim()).length === 1);
  const short = plain && items.every((it) => it[0].replace(/\]\([^)]*\)/g, '').length <= 72 && !it[0].includes('`'));
  const inner = (it) => (it.length === 1 ? inline(it[0], ctx) : it.some((l, k) => k && !l.trim()) || !it.every((l, k) => !k || !/^\s*([-*+] |\d+[.)] |```|!\[|>|#{1,6} )/.test(l)) ? blocks(it, ctx) : blocks(it, ctx).replace(/^<p>([\s\S]*)<\/p>$/, '$1'));
  let html;
  if (ordered && from === 1 && short && items.length >= 3 && items.length <= 6 && !goesOn(lines, i, items.length + 1)) {
    html = `<ol class="steps">${items.map((it, n) => press(`<li class="R ${turn(n + 1)} step"><b aria-hidden="true">${n + 1}</b><span>${inline(it[0], ctx)}</span></li>`)).join('')}</ol>`; // a short run of steps becomes cards
  } else if (ordered) {
    html = `<ol class="numbers"${from > 1 ? ` start="${from}"` : ''}>${items.map((it, n) => `<li><span class="R orange bead" aria-hidden="true">${from + n}</span><div>${inner(it)}</div></li>`).join('')}</ol>`;
  } else if (items.every((it) => /^\[[ xX]\] /.test(it[0]))) {
    html = `<ul class="tasks">${items.map((it) => { const done = it[0][1] !== ' '; return `<li><span class="R ${done ? 'mint' : 'white'} bead">${done ? icon('check') : ''}<span class="sr">${done ? 'Done:' : 'To do:'}</span></span><div>${inner([it[0].slice(4), ...it.slice(1)])}</div></li>`; }).join('')}</ul>`;
  } else if (items.length > 1 && plain && items.every((it) => /^\*\*[^*]+\*\*\s*\S/.test(it[0]))) {
    html = `<ul class="cards">${items.map((it, n) => press(`<li class="R white card"><span class="R ${turn(n + 1)} bead">${icon('check')}</span><div>${inline(it[0], ctx)}</div></li>`)).join('')}</ul>`; // points that open in bold become cards
  } else html = `<ul>${items.map((it) => `<li>${inner(it)}</li>`).join('')}</ul>`;
  return [html, i];
}
// does a later list in the same part of the post carry the count on?
function goesOn(lines, from, number) {
  let fence = false;
  for (let i = from; i < lines.length; i++) {
    if (/^ {0,3}(```|~~~)/.test(lines[i])) fence = !fence;
    if (fence) continue;
    if (/^#{1,6} /.test(lines[i])) return false;
    if (new RegExp(`^ {0,3}${number}[.)] `).test(lines[i])) return true;
  }
  return false;
}

/* ---------- tables ---------- */
const cells = (row) => row.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|(?=(?:[^`]*`[^`]*`)*[^`]*$)/).map((c) => c.trim());
function table(rows, ctx) {
  const head = cells(rows[0]), body = rows.slice(2).map(cells), all = body.flat();
  const images = all.map((c) => [...c.matchAll(IMAGE)]);
  if (all.length && images.every((m, n) => m.length === 1 && all[n].replace(IMAGE, '').trim() === '')) { // a table of pictures: side by side
    return `<div class="pair">${body.flatMap((r) => r.map((_, c) => [r, c])).map(([r, c]) => `<div>${head[c] ? `<p class="cap">${inline(head[c], ctx)}</p>` : ''}${picture([...r[c].matchAll(IMAGE)][0], ctx)}</div>`).join('')}</div>`;
  }
  if (head.length === 2 && all.reduce((s, c) => s + c.length, 0) / Math.max(all.length, 1) > 60) { // two columns of sentences: two cards
    return `<div class="pair">${head.map((h, c) => press(`<div class="R ${turn(c + 1)} half"><h3>${inline(h, ctx)}</h3><ul>${body.map((r) => `<li>${inline(r[c] || '', ctx)}</li>`).join('')}</ul></div>`)).join('')}</div>`;
  }
  return `<div class="R white table"><div tabindex="0"><table><thead><tr>${head.map((h) => `<th>${inline(h, ctx)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${head.map((_, c) => `<td>${inline(r[c] || '', ctx)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
}

/* ---------- quotes ---------- */
function quote(lines, ctx) {
  const alert = lines[0].match(/^\[!(\w+)\]\s*$/);
  if (alert && ALERTS[alert[1].toUpperCase()]) {
    const [color, sign] = ALERTS[alert[1].toUpperCase()];
    return press(`<div class="R ${color} note">${icon(sign)}<div>${blocks(lines.slice(1), ctx)}</div></div>`);
  }
  const last = lines.findLastIndex((l) => l.trim()), by = lines[last].match(/^(?:—|–|--)\s*(?!-)(.+)$/);
  if (by && last > 0) return { by: inline(by[1], ctx), html: blocks(lines.slice(0, last), ctx) };
  return press(`<blockquote class="R orange pull">${blocks(lines, ctx)}</blockquote>`);
}
const said = (run) => `<div class="${run.length > 1 ? 'says' : 'says one'}">${run.map((q, n) => press(`<figure class="R ${run.length > 1 ? turn(n + 1) : 'white'} say"><blockquote>${q.html}</blockquote><figcaption>${q.by}</figcaption></figure>`)).join('')}</div>`;

/* ---------- blocks ---------- */
const LINK_ONLY = /^(?:\[[^\]]+\]\(https?:[^)\s]+\)[\s,|]*)+$/;
function paragraph(text, ctx) {
  const t = text.trim();
  if (!t) return '';
  if (LINK_ONLY.test(t)) { // a line with nothing but links becomes buttons
    return `<div class="links">${[...t.matchAll(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g)].map((m) => `<a class="R white btn" href="${escape(m[2])}">${inline(m[1], ctx)}${icon('arrow-up-right')}</a>`).join('')}</div>`;
  }
  const only = t.match(/^`([^`]+)`$/);
  if (only) return codeBlock(only[1], 'code');
  return `<p>${inline(t, ctx)}</p>`;
}

function blocks(lines, ctx, top = false) {
  const out = [];
  let para = [], run = [];
  const quotes = () => { if (run.length) out.push(said(run)); run = []; };
  const flush = () => {
    if (!para.length) return;
    const html = paragraph(para.join('\n').replace(/ {2,}\n/g, '<br>\n'), ctx), prev = out.at(-1);
    if (html.startsWith('<div class="links">') && prev && prev.startsWith('<div class="links">')) out[out.length - 1] = prev.slice(0, -6) + html.slice(19);
    else if (html) out.push(html);
    para = [];
  };
  const put = (html) => { flush(); quotes(); out.push(html); };
  for (let i = 0; i < lines.length;) {
    const line = lines[i], s = line.trim();
    if (!s) { flush(); i++; continue; }
    const fence = line.match(/^ {0,3}(`{3,}|~{3,})\s*([\w+#-]*)/);
    if (fence) {
      let end = i + 1;
      while (end < lines.length && !(lines[end].trim().startsWith(fence[1]) && /^[`~]+$/.test(lines[end].trim()))) end++;
      put(codeBlock(lines.slice(i + 1, end).join('\n'), fence[2])); i = end + 1; continue;
    }
    const head = line.match(/^ {0,3}(#{1,6})\s+(.*?)\s*#*$/);
    if (head) { put(heading(head[1].length, head[2], ctx, top)); i++; continue; }
    if (/^ {0,3}([-*_])( *\1){2,}$/.test(line.trimEnd())) { put('<hr class="R white">'); i++; continue; }
    if (/^ {0,3}>/.test(line)) {
      const inner = [];
      while (i < lines.length && (/^ {0,3}>/.test(lines[i]) || (lines[i].trim() && inner.length && inner.at(-1).trim() && !/^ {0,3}(#|```|[-*+] |\d+[.)] )/.test(lines[i])))) inner.push(lines[i++].replace(/^ {0,3}> ?/, ''));
      flush();
      const q = quote(inner, ctx);
      if (typeof q === 'string') put(q); else run.push(q);
      continue;
    }
    if (line.includes('|') && i + 1 < lines.length && /^[\s|:-]{3,}$/.test(lines[i + 1]) && lines[i + 1].includes('-') && lines[i + 1].includes('|')) {
      const rows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) rows.push(lines[i++]);
      put(table(rows, ctx)); continue;
    }
    const linked = [...s.matchAll(LINKED)];
    if (linked.length && !s.replace(LINKED, '').trim()) {
      const all = linked.map((m) => picture([...m[1].matchAll(IMAGE)][0], ctx, m[2]));
      put(all.length > 1 ? `<div class="pair">${all.join('')}</div>` : all[0]); i++; continue;
    }
    const pics = [...s.matchAll(IMAGE)];
    if (pics.length && !s.replace(IMAGE, '').trim()) { // a line of pictures: one alone, two or more side by side
      put(pics.length > 1 ? `<div class="pair">${pics.map((m) => picture(m, ctx)).join('')}</div>` : picture(pics[0], ctx)); i++; continue;
    }
    if (MARK.test(line) && !(para.length && !/^ {0,3}([-*+]|1[.)]) /.test(line))) {
      flush(); quotes(); const [html, next] = list(lines, i, ctx); out.push(html); i = next; continue;
    }
    if (/^ {4,}\S/.test(line) && !para.length) {
      const code = [];
      while (i < lines.length && (/^ {4,}/.test(lines[i]) || (!lines[i].trim() && i + 1 < lines.length && /^ {4,}\S/.test(lines[i + 1])))) code.push(lines[i++]);
      put(codeBlock(code.join('\n'), 'code')); continue;
    }
    quotes(); para.push(line); i++;
  }
  flush(); quotes();
  return out.join('\n');
}

// "## Tip 8 : ListView", "## Day 8 ...", "## 8. ..." get their number on a rubber key
const NUMBERED = /^(?:#?\s*(?:tip|day|step|part)\s*#?(\d+)\s*[:.)-]?\s+|(\d+)[.)]\s+)(.+)$/i;
function heading(level, text, ctx, top) {
  const n = text.match(NUMBERED);
  if (top && level <= 2 && n) {
    const number = n[1] || n[2], title = inline(n[3], ctx), id = `p-${number}`;
    ctx.tips.push({ number, id });
    return `<h2 class="numbered" id="${id}"><span class="R ${turn(ctx.tips.length - 1)} bead">${number}</span><span>${title}</span></h2>`;
  }
  const h = Math.min(Math.max(level, 2), 4);
  return `<h${h} id="p-${slugify(text.replace(/[`*_]/g, ''))}">${inline(text, ctx)}</h${h}>`;
}

/* ---------- one post ---------- */
export function render(source, { base = '', sizes = {}, link = (url) => url } = {}) {
  const { meta, body } = frontMatter(source);
  const ctx = { base, sizes, link, tips: [] };
  const clean = body.replace(/<!--[\s\S]*?-->/g, '').split('\n');
  let html = blocks(clean, ctx, true);
  if (ctx.tips.length > 1) { // a post of numbered parts opens with a row of keys
    html = `<nav class="keyrow" aria-label="Parts of this post">${ctx.tips.map((t, n) => `<a class="R ${turn(n)} key" href="#${t.id}" data-scroll="${t.id}">${t.number}</a>`).join('')}</nav>\n${html}`;
  } else html = html.replace('<p>', '<p class="first">');
  const words = clean.join(' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return { meta, html, tips: ctx.tips, minutes: Math.max(1, Math.round(words / 220)) };
}
