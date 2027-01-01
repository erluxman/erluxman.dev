// The dialog for the picture on top of a post: first every picture to pick from, then the values of the one that was picked.
import { cover } from '../pages.js';
import { DRAWINGS, ICONS, PALETTE, describe, drawing, isDrawing, lines, values } from '../art/drawings.js';

const $ = (id) => document.getElementById(id), box = $('studio');
const make = (tag, more = {}, ...inside) => { const { data, ...rest } = more, el = Object.assign(document.createElement(tag), rest); Object.assign(el.dataset, data); el.append(...inside); return el; };
const iconOf = (name) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name][0]}</svg>`;
const spoken = (name) => name.replaceAll('-', ' ');
let answer, now, v, kind;

const done = (result) => { box.close(); answer?.(result); answer = null; };
const draw = () => { $('studio-art').innerHTML = drawing(kind, v, true); $('studio-art').setAttribute('aria-label', describe(kind, v)); };
let soon; const redraw = () => { cancelAnimationFrame(soon); soon = requestAnimationFrame(draw); };

/* ---------- pick ---------- */
function pick(shelf, title) {
  show('pick', 'Pick the picture on top');
  const card = (name, html, on, act) => { const b = make('button', { type: 'button', className: 'pic', onclick: act }, make('span', { className: 'mini', innerHTML: html, ariaHidden: 'true' }), name); b.setAttribute('aria-pressed', on); return b; };
  const own = '<div class="R purple tile"><span class="R white">Yours</span></div>';
  $('studio-pick').replaceChildren(
    ...Object.entries(DRAWINGS).map(([name, d]) => card(d.name, shelf.show(cover(now.cover === name ? now : { cover: name }, shelf.covers)), now.cover === name, () => edit(name))),
    card('A word from the title', cover({ title }, {}), !now.cover, () => done({})),
    card('My own picture', now.cover && !isDrawing(now.cover) ? shelf.show(cover(now, {})) : own, !!now.cover && !isDrawing(now.cover), () => done('own')),
  );
  $('studio-pick').scrollTop = 0; $('studio-pick').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' });
}

/* ---------- edit ---------- */
function edit(name) {
  kind = name; v = values(now.cover === name ? now : { cover: name });
  show('edit', DRAWINGS[name].name); form(); draw();
}
const form = () => { $('studio-form').replaceChildren(...DRAWINGS[kind].fields.map((f) => control(f, v, f.key))); };
function control(f, from, id) {
  const put = (value) => { from[f.key] = value; redraw(); }, name = `s-${id}`;
  const line = (input) => { input.id = name; return make('div', { className: 'line' }, make('label', { htmlFor: name, textContent: f.label }), input); };
  const group = (...inside) => { const el = make('div', { className: 'line' }, make('span', { id: name, textContent: f.label }), ...inside); el.setAttribute('role', 'group'); el.setAttribute('aria-labelledby', name); return el; };
  if (f.type === 'text') return line(make('input', { value: from[f.key], maxLength: f.max, oninput: (e) => put(e.target.value.replace(/[;|]/g, ',')) }));
  if (f.type === 'link') { const el = line(make('input', { value: from[f.key], inputMode: 'url', spellcheck: false, placeholder: 'https://', oninput: (e) => put(e.target.value) })); el.classList.add('to'); el.lastChild.setAttribute('list', 'all-posts'); return el; }
  if (f.type === 'code') return line(make('textarea', { value: from[f.key], rows: 6, maxLength: 700, spellcheck: false, className: 'codes', oninput: (e) => put(e.target.value.replace(/\t/g, '  ')) }));
  if (f.type === 'number') return line(make('input', { type: 'number', value: from[f.key], min: f.min, max: f.max, step: 'any', oninput: (e) => { const n = e.target.valueAsNumber; if (Number.isFinite(n)) put(Math.min(f.max, Math.max(f.min, n))); }, onchange: (e) => { e.target.value = from[f.key]; } }));
  if (f.type === 'choice') return line(make('select', { onchange: (e) => put(e.target.value) }, ...f.options.map((o) => make('option', { value: o, textContent: o[0].toUpperCase() + o.slice(1), selected: from[f.key] === o }))));
  if (f.type === 'color') {
    const all = make('div', { className: 'swatches' }, ...Object.keys(PALETTE).map((c) => { const b = make('button', { type: 'button', title: c, ariaLabel: c, onclick: () => { put(c); for (const s of all.children) s.setAttribute('aria-pressed', s === b); } }); b.style.setProperty('--c', PALETTE[c][0]); b.setAttribute('aria-pressed', from[f.key] === c); return b; }));
    return group(all);
  }
  if (f.type === 'icon') return group(iconPicker(from[f.key], put));
  return list(f, from, id);
}
function iconPicker(start, put) {
  const face = (name) => `${iconOf(name)}<span>${spoken(name)}</span>`, open = make('button', { type: 'button', className: 'chosen', innerHTML: face(start) }), find = make('input', { type: 'search', placeholder: 'Find an icon', ariaLabel: 'Find an icon' }), grid = make('div', { className: 'icons' }), panel = make('div', { className: 'finder', hidden: true }, find, grid);
  const fill = () => {
    const words = find.value.toLowerCase().split(/\s+/).filter(Boolean), hits = Object.keys(ICONS).filter((n) => words.every((w) => `${spoken(n)} ${ICONS[n][1]}`.includes(w)));
    grid.replaceChildren(...hits.map((n) => make('button', { type: 'button', title: spoken(n), ariaLabel: spoken(n), innerHTML: iconOf(n), onclick: () => { put(n); open.innerHTML = face(n); toggle(false); open.focus(); } })), ...(hits.length ? [] : [make('p', { textContent: 'No icon by that word.' })]));
  };
  const toggle = (on) => { panel.hidden = !on; open.setAttribute('aria-expanded', on); if (on) { find.value = ''; fill(); find.focus(); } };
  open.setAttribute('aria-expanded', false); open.onclick = () => toggle(panel.hidden); find.oninput = fill;
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); toggle(false); open.focus(); } });
  return make('div', { className: 'pick-icon' }, open, panel);
}
function list(f, from, id) {
  const all = from[f.key], again = (focus) => { form(); redraw(); focus && $('studio-form').querySelector(focus)?.focus(); };
  const el = make('fieldset', { className: 'rows' }, make('legend', { textContent: f.label }), ...all.map((row, i) => {
    const move = (to, label, sign) => make('button', { type: 'button', textContent: sign, ariaLabel: `${label} ${f.one.toLowerCase()} ${i + 1}`, disabled: to < 0 || to >= all.length, onclick: () => { [all[i], all[to]] = [all[to], all[i]]; again(); } });
    return make('div', { className: 'item' }, make('div', { className: 'item-top' }, make('b', { textContent: `${f.one} ${i + 1}` }), move(i - 1, 'Move up', '↑'), move(i + 1, 'Move down', '↓'), ...(f.min < f.max ? [make('button', { type: 'button', textContent: '×', ariaLabel: `Remove ${f.one.toLowerCase()} ${i + 1}`, disabled: all.length <= f.min, onclick: () => { all.splice(i, 1); again(); } })] : [])), ...f.cells.map((c) => control(c, row, `${id}-${i}-${c.key}`)));
  }));
  if (f.min < f.max) el.append(make('button', { type: 'button', className: 'R white add', textContent: `Add a ${f.one.toLowerCase()}`, disabled: all.length >= f.max, onclick: () => { all.push(Object.fromEntries(f.cells.map((c) => [c.key, c.start]))); again(`#s-${id}-${all.length - 1}-${f.cells[0].key}`); } }));
  return el;
}

/* ---------- the dialog ---------- */
function show(view, title) { $('studio-title').textContent = title; $('studio-pick').hidden = view !== 'pick'; $('studio-edit').hidden = $('studio-acts').hidden = view !== 'edit'; if (!box.open) box.showModal(); }
$('studio-art').addEventListener('click', (e) => e.preventDefault()); // its buttons only show how they press
$('studio-form').addEventListener('submit', (e) => e.preventDefault());
box.addEventListener('cancel', (e) => { e.preventDefault(); done(null); });
$('studio-close').onclick = () => done(null);
$('studio-use').onclick = () => done({ cover: kind, ...lines(kind, v) });
$('studio-reset').onclick = () => { v = values({ cover: kind }); form(); draw(); };
/* answers with the post's new "cover" lines, 'own' for a picture file, or null when nothing should change */
export function chooseCover({ shelf, title, top, edit: straight }) {
  now = { ...top };
  return new Promise((resolve) => { answer = resolve; $('studio-all').onclick = () => { now = { cover: kind, ...lines(kind, v) }; pick(shelf, title); }; if (straight && isDrawing(top.cover)) edit(top.cover); else pick(shelf, title); });
}

/* ---------- the same drawing as one picture, for the card that other sites show beside a link ---------- */
const asData = async (url) => { const blob = await (await fetch(url)).blob(); return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); }); };
let looks;
async function look() {
  const all = (await Promise.all(['feel.css', 'engine/rubber-md.css', 'blog.css', 'art/art.css'].map(async (f) => (await fetch(`/blog/${f}`)).text()))).join('\n'), urls = [...new Set([...all.matchAll(/url\((\/blog\/[^)]+)\)/g)].map((m) => m[1]))];
  const data = await Promise.all(urls.map(asData)); return urls.reduce((css, url, i) => css.replaceAll(`url(${url})`, `url(${data[i]})`), all);
}
export async function sharePicture(top) {
  const w = 1200, h = 630, css = await (looks ??= look()), scene = new DOMParser().parseFromString(`<div class="paper"><div class="hold">${drawing(top.cover, values(top))}</div></div>`, 'text/html').body.firstChild;
  const body = new XMLSerializer().serializeToString(scene), svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml"><style>${css.replace(/[<&]/g, (c) => (c === '<' ? '&lt;' : '&amp;'))} .paper{width:${w}px;height:${h}px;background:#f9f1ec;overflow:hidden} .hold{width:800px;margin:15px auto}</style>${body}</div></foreignObject></svg>`;
  const shot = new Image(); shot.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`; await shot.decode(); await new Promise((ok) => setTimeout(ok, 120)); // fonts inside the picture
  const canvas = make('canvas', { width: w, height: h }); canvas.getContext('2d').drawImage(shot, 0, 0);
  const file = await new Promise((ok) => canvas.toBlob(ok, 'image/webp', 0.88)); return file?.type === 'image/webp' ? file : null;
}
