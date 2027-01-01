// The writing desk in the browser: fields and markdown on one side, the finished page on the other.
import { frontMatter, slugify } from '../engine/rubber-md.js';
import { article, cover, needsShare } from '../pages.js';
import { DRAWINGS, isDrawing } from '../art/drawings.js';
import { chooseCover, sharePicture } from './studio.js';

const $ = (id) => document.getElementById(id), text = $('text'), FIELDS = ['title', 'date', 'description', 'series'];
let shelf, slug = '', meta = {}, seen = 'new', saved = '', typedSlug = false, top = {};

async function ask(method, act, query = {}, body) {
  const answer = await fetch(`/api/${act}?${new URLSearchParams(query)}`, { method, headers: { 'x-desk': 'yes' }, body }).catch(() => { throw new Error('The editor isn’t running any more. Start it again with pnpm write.'); });
  const data = await answer.json();
  if (!answer.ok) throw new Error(data.error);
  return data;
}
const say = (message, bad) => { $('say').textContent = message; $('say').classList.toggle('bad', !!bad); };
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); };

/* ---------- a post as a file ---------- */
const quoted = (v) => (/^(["']).*\1$/.test(v) ? (v[0] === '"' ? `'${v}'` : `"${v}"`) : v), value = (v) => quoted(v.replace(/\s+/g, ' ').trim());
const isTop = (key) => /^cover(-|$)/.test(key), topOf = (m) => Object.fromEntries(Object.entries(m).filter(([key]) => isTop(key)));
function source() { // the picture's own lines stand together, where "cover" stood
  const all = {}, fields = Object.fromEntries(FIELDS.map((name) => [name, value($(name).value)]));
  for (const key of new Set([...Object.keys(meta), ...FIELDS, 'cover'])) {
    if (key === 'cover') for (const [k, v] of Object.entries(top)) all[k] = quoted(v);
    else if (!isTop(key)) { const v = key in fields ? fields[key] : value(meta[key]); if (v || !(key in fields)) all[key] = v; }
  }
  return `---\n${Object.entries(all).map(([k, v]) => `${k}: ${v}`).join('\n')}\n---\n\n${text.value.replace(/^\n+/, '').trimEnd()}\n`;
}
const changed = () => source() !== saved;

/* ---------- the preview: only the part that changed is redrawn, so pictures don't blink ---------- */
const view = $('look');
const framed = new Promise((done) => view.addEventListener('load', done, { once: true }));
view.src = '/blog/editor/look.html';
function sync(old, now) {
  const a = [...old.childNodes], b = [...now.childNodes]; let i = 0, j = 0;
  while (i < a.length && i < b.length && a[i].isEqualNode(b[i])) i++;
  while (j < a.length - i && j < b.length - i && a[a.length - 1 - j].isEqualNode(b[b.length - 1 - j])) j++;
  const out = a.slice(i, a.length - j), put = b.slice(i, b.length - j);
  if (out.length === 1 && put.length === 1 && out[0].nodeType === 1 && out[0].children.length && out[0].cloneNode().isEqualNode(put[0].cloneNode())) return sync(out[0], put[0]);
  const after = a[a.length - j] || null;
  out.forEach((n) => n.remove()); put.forEach((n) => old.insertBefore(n, after));
  return put.find((n) => n.nodeType === 1);
}
function draw() {
  const doc = view.contentDocument, main = doc?.querySelector('main');
  if (!main || !shelf) return;
  const now = doc.createElement('main'), fresh = !main.firstChild;
  now.innerHTML = article(slug || 'new-post', source(), shelf);
  const spot = sync(main, now);
  if (spot && !fresh && document.activeElement === text) spot.scrollIntoView({ block: 'nearest' });
}
let soon; const redraw = () => { clearTimeout(soon); soon = setTimeout(draw, 60); document.title = `${changed() ? '• ' : ''}${$('title').value || 'New post'} | Write`; };
framed.then(() => view.contentDocument.addEventListener('click', (event) => {
  const key = event.target.closest('[data-scroll]'); if (event.target.closest('a')) event.preventDefault();
  if (key) view.contentDocument.getElementById(key.dataset.scroll)?.scrollIntoView({ behavior: 'smooth' });
}));
document.querySelector('.sizes').addEventListener('click', (event) => {
  const button = event.target.closest('button'); if (!button) return;
  for (const b of event.currentTarget.children) b.setAttribute('aria-pressed', b === button);
  view.style.width = button.dataset.w ? `${button.dataset.w}px` : ''; view.style.maxWidth = '100%';
});

/* ---------- opening and saving ---------- */
const option = (v, label) => Object.assign(document.createElement('option'), { value: v, textContent: label });
function showCover() {
  const now = { slug, title: $('title').value, ...top };
  $('cover-thumb').innerHTML = shelf ? cover(now, shelf.covers) : ''; $('cover-thumb').querySelector('.art')?.removeAttribute('role');
  $('cover-name').textContent = isDrawing(top.cover) ? DRAWINGS[top.cover].name : top.cover ? top.cover.split('/').pop() : 'A word from the title';
  $('cover-edit').hidden = !isDrawing(top.cover);
}
async function refresh() {
  shelf = { ...shelf, ...await ask('GET', 'shelf') };
  $('pick').replaceChildren(option('', slug ? 'Open a post' : 'New post'), ...shelf.posts.map((p) => option(p.slug, `${p.draft ? 'Draft: ' : ''}${p.title}`))); $('pick').value = slug;
  $('all-posts').replaceChildren(...shelf.posts.map((p) => Object.assign(option(`/blog/${p.slug}/`, p.title), { label: p.title })));
  $('all-series').replaceChildren(...[...new Set(shelf.posts.map((p) => p.series).filter(Boolean))].map((s) => option(s, s)));
}
const leave = () => !changed() || confirm('This post has changes you haven’t saved. Leave them behind?');
function fill(from, body) {
  meta = from; top = topOf(from); for (const name of FIELDS) $(name).value = meta[name] || '';
  showCover(); text.value = body.replace(/^\n+/, ''); text.scrollTop = 0; text.setSelectionRange(0, 0);
  $('slug').value = slug; $('slug').readOnly = seen !== 'new'; typedSlug = false; view.contentDocument?.querySelector('main')?.replaceChildren();
  saved = source(); redraw();
}
async function open(name) {
  const post = await ask('GET', 'post', { slug: name }), { meta: m, body } = frontMatter(post.source);
  slug = name; seen = post.version; fill(m, body); history.replaceState(null, '', `#${name}`); $('pick').value = name;
  say(m.draft === 'true' ? 'A draft. Only you can see it.' : '');
}
function blank() { slug = ''; seen = 'new'; fill({ title: '', date: today(), draft: 'true' }, ''); history.replaceState(null, '', location.pathname); $('pick').value = ''; say('A new draft. Only you can see it until you publish.'); $('title').focus(); }

let saving, shared = '';
const save = () => (saving ??= keep().finally(() => { saving = null; }));
async function keep() {
  const name = slug || $('slug').value;
  if (!$('title').value.trim()) { $('title').focus(); throw new Error('Give the post a title first.'); }
  if (seen !== 'new' && !changed()) return;
  const now = source(), { version, trouble } = await ask('PUT', 'post', { slug: name, seen }, now), picture = JSON.stringify(top);
  slug = name; seen = version; saved = now; $('slug').value = slug; $('slug').readOnly = true; history.replaceState(null, '', `#${slug}`);
  if (needsShare(top, shelf.covers) && shared !== name + picture) { const shot = await sharePicture(top).catch(() => null); if (shot) { await ask('PUT', 'share', { slug: name }, shot); shared = name + picture; } }
  await refresh(); redraw(); say(trouble.length ? `Saved. ${trouble.join(' ')}` : 'Saved on this computer.');
}
const guard = (job) => async (...args) => { try { await job(...args); } catch (error) { say(error.message, true); } };
$('save').onclick = guard(save);
$('new').onclick = () => { if (leave()) blank(); };
$('pick').onchange = guard(async () => { const to = $('pick').value; if (!leave()) { $('pick').value = slug; return; } if (to) await open(to); else blank(); });
$('form').addEventListener('submit', (event) => event.preventDefault());
$('form').addEventListener('input', (event) => {
  if (event.target === $('slug')) { typedSlug = true; $('slug').value = $('slug').value.toLowerCase().replace(/[^a-z0-9-]+/g, '-'); }
  if (event.target === $('title') && seen === 'new' && !typedSlug) $('slug').value = slugify($('title').value.normalize('NFKD').replace(/[^\x20-\x7e]/g, '')).slice(0, 80).replace(/-$/, '');
  if (event.target === $('title') && !top.cover) showCover();
  redraw();
});
addEventListener('beforeunload', (event) => { if (changed()) event.preventDefault(); });
addEventListener('keydown', (event) => {
  if (!(event.metaKey || event.ctrlKey) || event.altKey) return;
  const key = event.key.toLowerCase();
  if (key === 's') { event.preventDefault(); $('save').click(); }
  if (event.target === text && (key === 'b' || key === 'i')) { event.preventDefault(); around(key === 'b' ? '**' : '*'); }
  if (event.target === text && key === 'k') { event.preventDefault(); hyperlink(); }
});

/* ---------- writing helpers; execCommand keeps Undo working ---------- */
const put = (words, from = text.selectionStart, to = text.selectionEnd) => { text.focus(); text.setSelectionRange(from, to); if (!document.execCommand('insertText', false, words)) { text.setRangeText(words, from, to, 'end'); redraw(); } };
function around(mark) { const { selectionStart: a, selectionEnd: b } = text, words = text.value.slice(a, b) || 'words'; put(mark + words + mark, a, b); text.setSelectionRange(a + mark.length, a + mark.length + words.length); }
function block(words, select) { // after the paragraph the cursor is in, with the part to change selected
  const next = text.value.indexOf('\n\n', text.selectionEnd), at = next < 0 || !text.selectionEnd ? (text.selectionEnd && text.value.length) : next + 2, before = text.value.slice(0, at), gap = !before.trim() ? '' : before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
  put(`${gap}${words}\n\n`, at, at); const start = at + gap.length + words.indexOf(select); text.setSelectionRange(start, start + select.length);
}
function hyperlink() { // around the words that are selected, in any card, step, quote or sentence
  const { selectionStart: a, selectionEnd: b } = text, picked = text.value.slice(a, b), words = picked.trim() || 'words', lead = picked.match(/^\s*/)[0], url = 'https://';
  put(`${lead}[${words}](${url})`, a, a + lead.length + (picked.trim() ? picked.trim().length : picked.length - lead.length)); const start = a + lead.length + (picked.trim() ? words.length + 3 : 1); text.setSelectionRange(start, start + (picked.trim() ? url.length : words.length));
}
const BLOCKS = [
  ['Heading', 'white', '## Heading', 'Heading'], ['Steps', 'blue', '1. First step\n2. Second step\n3. Third step', 'First step'], ['Cards', 'white', '- **First point:** why it matters\n- **Second point:** why it matters', 'First point'],
  ['Big quote', 'orange', '> The line people should remember.', 'The line people should remember.'], ['Someone said', 'yellow', '> What they said.\n> — Their name', 'What they said.'], ['Tip', 'mint', '> [!TIP]\n> A tip.', 'A tip.'], ['Warning', 'yellow', '> [!WARNING]\n> What can go wrong.', 'What can go wrong.'],
  ['Code', 'dark', '```dart\nprint("hello");\n```', 'print("hello");'], ['Table', 'white', '| One | Two |\n| --- | --- |\n| a | b |', 'One'], ['Button', 'cyan', '[Read more](https://erluxman.dev)', 'Read more'],
];
for (const [name, color, words, select] of BLOCKS) { const b = Object.assign(document.createElement('button'), { type: 'button', className: `R ${color}`, textContent: name }); b.onclick = () => block(words, select); $('blocks').append(b); }
const picture = Object.assign(document.createElement('button'), { type: 'button', className: 'R purple', textContent: 'Picture' });
let forCover = false; picture.onclick = () => { forCover = false; $('file').click(); }; $('blocks').append(picture);
const linker = Object.assign(document.createElement('button'), { type: 'button', className: 'R white', textContent: 'Link', title: 'Select words first. A card, step or quote with one link presses like a button.' }); linker.onclick = hyperlink; $('blocks').append(linker);

/* ---------- pictures: big ones are made smaller before they are kept ---------- */
async function lighter(file) {
  if (!/^image\/(png|jpeg)$/.test(file.type)) return file;
  const shot = await createImageBitmap(file), by = Math.min(1, 1600 / shot.width), canvas = Object.assign(document.createElement('canvas'), { width: Math.round(shot.width * by), height: Math.round(shot.height * by) });
  canvas.getContext('2d').drawImage(shot, 0, 0, canvas.width, canvas.height);
  const small = await new Promise((done) => canvas.toBlob(done, 'image/webp', 0.86));
  return small?.type === 'image/webp' && small.size < file.size ? small : file;
}
async function bring(list, onTop) {
  for (const file of list) {
    if (!file.type.startsWith('image/')) { say(`${file.name} is not a picture.`, true); continue; }
    say('Adding the picture…');
    const data = await lighter(file), ext = { 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/avif': 'avif' }[data.type], stem = slugify(file.name.replace(/\.\w+$/, '').normalize('NFKD').replace(/[^\x20-\x7e]/g, '')).slice(0, 60) || 'picture';
    if (!ext) { say('Use a WebP, PNG, JPG, GIF or AVIF picture.', true); continue; }
    const { name, sizes } = await ask('PUT', 'picture', { name: `${stem}.${ext}` }, data); shelf.sizes = sizes;
    if (onTop) setTop({ cover: name }); else block(`![What the picture shows](../media/${name})`, 'What the picture shows');
    say(onTop ? 'The picture is on top of the post.' : 'The picture is in. Say what it shows, for people who can’t see it.');
  }
  redraw();
}
const setTop = (now) => { top = now; showCover(); redraw(); };
const choose = (edit) => guard(async () => { const now = await chooseCover({ shelf, title: $('title').value, top, edit }); if (now === 'own') { forCover = true; $('file').click(); } else if (now) setTop(now); });
$('cover').onclick = choose(false); $('cover-edit').onclick = choose(true);
$('file').onchange = guard(async () => { const list = [...$('file').files]; $('file').value = ''; await bring(forCover ? list.slice(0, 1) : list, forCover); });
text.addEventListener('paste', guard(async (event) => { const list = [...event.clipboardData.files]; if (list.length) { event.preventDefault(); await bring(list); } }));
for (const type of ['dragenter', 'dragover']) text.addEventListener(type, (event) => { if (event.dataTransfer.types.includes('Files')) { event.preventDefault(); text.classList.add('drop'); } });
for (const type of ['dragleave', 'drop']) text.addEventListener(type, () => text.classList.remove('drop'));
text.addEventListener('drop', guard(async (event) => { const list = [...event.dataTransfer.files]; if (list.length) { event.preventDefault(); await bring(list); } }));
for (const type of ['dragover', 'drop']) addEventListener(type, (event) => { if (event.dataTransfer?.types.includes('Files')) event.preventDefault(); });

/* ---------- publishing ---------- */
const line = (tag, words) => Object.assign(document.createElement(tag), { textContent: words });
const list = (items) => { const ul = document.createElement('ul'); ul.append(...items.map((i) => line('li', i))); return ul; };
const link = (href, words) => Object.assign(line('a', words), { href, target: '_blank', rel: 'noopener' });
function show(title, parts, yes) { $('ask-title').textContent = title; $('ask-body').replaceChildren(...parts); $('ask-yes').hidden = !yes; $('ask-yes').disabled = false; $('ask-no').textContent = yes ? 'Not yet' : 'Close'; if (!$('ask').open) $('ask').showModal(); }
let waiting = 0;
$('publish').onclick = guard(async () => {
  $('publish').disabled = true;
  try {
    await save(); say('Checking the post…');
    const plan = await ask('GET', 'plan', { slug }); say('');
    if (plan.trouble.length) return show('Not ready yet', [line('p', 'Fix this first:'), list(plan.trouble)]);
    if (!plan.changed.length && !plan.waiting.length) return show('Already published', [line('p', 'The site has this version, so there is nothing new to send.')]);
    waiting = plan.waiting.length;
    show('Publish this post?', [line('p', 'Everyone will be able to read it at'), line('p', plan.address.replace('https://', '')), line('p', 'These files go to GitHub:'), list(plan.changed), ...(waiting ? [line('p', `${waiting === 1 ? 'One earlier commit' : `${waiting} earlier commits`} on this computer will go along:`), list(plan.waiting)] : [])], true);
  } finally { $('publish').disabled = false; }
});
$('ask-no').onclick = () => $('ask').close();
$('ask-yes').onclick = async () => {
  $('ask-yes').disabled = true; $('ask-body').replaceChildren(line('p', 'Sending it to GitHub…'));
  try {
    const done = await ask('POST', 'publish', { slug, waiting }), where = line('p', 'GitHub has it and is building the site. When that is done, the post is at ');
    where.append(link(done.address, done.address.replace('https://', '')), '.');
    await refresh(); await open(slug); show('Sent', [where, ...(done.progress ? [link(done.progress, 'Watch it being built')] : [])]);
  } catch (error) { show('It didn’t go out', error.message.split('\n').map((l) => line('p', l))); }
};

guard(async () => { await refresh(); await framed; const name = location.hash.slice(1); if (shelf.posts.some((p) => p.slug === name)) await open(name); else blank(); })();
