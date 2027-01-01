// The writing desk in the browser: fields and markdown on one side, the finished page on the other.
import { frontMatter, slugify } from '../engine/rubber-md.js';
import { article, cover, needsShare } from '../pages.js';
import { DRAWINGS, isDrawing } from '../art/drawings.js';
import { chooseCover, sharePicture } from './studio.js';

const KIND = document.querySelector('meta[name=desk]').content;
const desk = (await import(KIND === 'computer' ? './desk-local.js' : './desk-github.js')).connect();
const $ = (id) => document.getElementById(id), text = $('text'), FIELDS = ['title', 'date', 'description', 'series'];
let shelf, slug = '', meta = {}, seen = 'new', saved = '', typedSlug = false, top = {};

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
view.src = '/blog/editor/look/';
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
  now.innerHTML = desk.show(article(slug || 'new-post', source(), shelf));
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
  $('cover-thumb').innerHTML = shelf ? desk.show(cover(now, shelf.covers)) : ''; $('cover-thumb').querySelector('.art')?.removeAttribute('role');
  $('cover-name').textContent = isDrawing(top.cover) ? DRAWINGS[top.cover].name : top.cover ? top.cover.split('/').pop() : 'A word from the title';
  $('cover-edit').hidden = !isDrawing(top.cover);
}
async function refresh() {
  shelf = { ...shelf, ...await desk.shelf(), show: desk.show };
  $('pick').replaceChildren(option('', slug ? 'Open a post' : 'New post'), ...shelf.posts.map((p) => option(p.slug, `${p.draft ? 'Draft: ' : p.waiting ? 'Waiting to be merged: ' : ''}${p.title}`))); $('pick').value = slug;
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
  const post = await desk.post(name), { meta: m, body } = frontMatter(post.source);
  slug = name; seen = post.version; fill(m, body); address(name); $('pick').value = name; $('discard').hidden = !post.mine;
  say(post.note || (m.draft === 'true' ? desk.draft : ''));
}
const address = (name) => history.replaceState(null, '', `/blog/write/?blog=${name}`);
function blank() { slug = ''; seen = 'new'; fill({ title: '', date: today(), draft: 'true' }, ''); address('new'); $('pick').value = ''; $('discard').hidden = true; say(desk.draft); $('title').focus(); }

let saving, shared = '';
const save = () => (saving ??= keep().finally(() => { saving = null; }));
async function keep() {
  const name = slug || $('slug').value;
  if (!$('title').value.trim()) { $('title').focus(); throw new Error('Give the post a title first.'); }
  if (seen !== 'new' && !changed()) return;
  const now = source(), { version, trouble } = await desk.keep(name, now, seen), picture = JSON.stringify(top);
  slug = name; seen = version; saved = now; $('slug').value = slug; $('slug').readOnly = true; address(slug); $('discard').hidden = desk.place === 'computer';
  if (needsShare(top, shelf.covers) && shared !== name + picture) { const shot = await sharePicture(top).catch(() => null); if (shot) { await desk.share(name, shot); shared = name + picture; } }
  await refresh(); redraw(); say(trouble.length ? `Saved. ${trouble.join(' ')}` : desk.saved);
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
    const { name, sizes } = await desk.picture(`${stem}.${ext}`, data); shelf.sizes = sizes;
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

/* ---------- sending: a pull request, or from your own computer straight to the site ---------- */
const line = (tag, words, more) => Object.assign(document.createElement(tag), { textContent: words }, more);
const list = (items) => { const ul = document.createElement('ul'); ul.append(...items.map((i) => line('li', i))); return ul; };
const link = (href, words) => line('a', words, { href, target: '_blank', rel: 'noopener' });
let agree;
function show(title, parts, yes, act) { $('ask-title').textContent = title; $('ask-body').replaceChildren(...parts); $('ask-yes').hidden = !yes; $('ask-yes').textContent = yes || ''; $('ask-yes').disabled = false; $('ask-no').textContent = yes ? 'Not yet' : 'Close'; agree = act; if (!$('ask').open) $('ask').showModal(); }
const fault = (title, error) => { forgetful(); show(title, error.message.split('\n').map((l) => line('p', l))); };
$('ask-no').onclick = () => $('ask').close();
$('ask-yes').onclick = async () => {
  $('ask-yes').disabled = true;
  try { await agree(); } catch (error) { fault('It didn’t go out', error); }
};
const busy = (words) => $('ask-body').replaceChildren(line('p', words));
const press = (button, job) => guard(async () => { $(button).disabled = true; try { await save(); say('Checking the post…'); await job(); } finally { $(button).disabled = false; } });

$('send').onclick = press('send', async () => {
  const { trouble, changed, into, pull } = await desk.proposal(slug); say('');
  if (trouble.length) return show('Not ready yet', [line('p', 'Fix this first:'), list(trouble)]);
  if (!changed.length) return show('Nothing new to send', [line('p', pull ? 'The pull request already has this version.' : 'The site already has this version.'), ...(pull ? [link(pull, 'Open the pull request')] : [])]);
  const ask = () => show(pull ? 'Add this to the open pull request?' : 'Open a pull request?', [line('p', `These files go to GitHub, on a branch of their own. Nothing changes on the site until you merge it${into === 'main' ? '' : ` into ${into}, which has the blog until it’s on main`}.`), list(changed)], pull ? 'Add it' : 'Open pull request', send);
  if (desk.key && !desk.key.get()) askKey(ask); else ask();
});
async function send() {
  busy('Sending it to GitHub…');
  const done = await desk.propose(slug), said = line('p', done.finish ? 'The post is on GitHub. One press there opens the pull request: ' : done.again ? 'The open pull request has your new version: ' : 'Look at it, and merge it, on GitHub: ');
  said.append(link(done.address, done.finish ? 'Create the pull request' : `Pull request ${done.number}`), '.');
  await refresh(); await open(slug); show(done.finish ? 'One press left' : done.again ? 'Added' : 'Pull request open', [said, line('p', 'GitHub builds a copy of the site with this post, so you can look before you merge it.'), ...(desk.latest ? [line('p', 'After you merge it, press Get latest here, so this computer has it too.')] : [])]);
}
/* the live form asks for the key once; on your own computer there is none to ask for */
function askKey(then) {
  const box = line('input', '', { type: 'password', id: 'key', autocomplete: 'off', spellcheck: false, placeholder: 'github_pat_…' }), keep = line('input', '', { type: 'checkbox' }), steps = document.createElement('ol'), first = line('li', 'Open '), ticked = line('label', '', { className: 'keep' });
  first.append(link(desk.keyPage, 'GitHub’s page for a new key'), '. Most of it is filled in.');
  steps.append(first, line('li', `Under Repository access, pick Only select repositories, then ${desk.repository}.`), line('li', 'Press Generate token, copy the key, and paste it here.'));
  ticked.append(keep, ' Keep it in this browser, if only you use it'); const label = line('label', 'Your key', { htmlFor: 'key' });
  show('Connect GitHub once', [line('p', 'The key shows GitHub that it’s you. It works for this one repository, goes from this browser only to GitHub, and runs out after 90 days.'), steps, label, box, ticked], 'Connect', async () => {
    try { desk.key.set(box.value.trim(), keep.checked); } catch (error) { const old = $('ask-body').querySelector('.bad'); old?.remove(); box.after(line('p', error.message, { className: 'bad' })); $('ask-yes').disabled = false; box.focus(); return; }
    forgetful(); then();
  });
  box.focus();
}
const forgetful = () => { $('forget').hidden = !desk.key?.get(); };
$('forget').onclick = () => { desk.key.forget(); forgetful(); say('This browser no longer has your GitHub key.'); };
$('discard').onclick = () => show('Throw this draft away?', [line('p', 'The words you changed in this browser go away for good. What is on GitHub stays as it is.')], 'Throw it away', async () => {
  const name = slug; await desk.discard(name); saved = source(); await refresh(); $('ask').close();
  if (shelf.posts.some((p) => p.slug === name)) await open(name); else blank();
  say('The draft is gone.');
});

if (desk.place === 'computer') {
  for (const id of ['publish', 'latest']) $(id).hidden = false;
  $('latest').onclick = guard(async () => { if (changed()) throw new Error('Save this post first.'); say('Asking GitHub…'); const { news } = await desk.latest(); await refresh(); if (slug && shelf.posts.some((p) => p.slug === slug)) await open(slug); else blank(); say(news ? 'This computer now has the latest from GitHub.' : 'This computer already has the latest.'); });
  $('publish').onclick = press('publish', async () => {
    const plan = await desk.plan(slug), waiting = plan.waiting.length; say('');
    if (plan.trouble.length) return show('Not ready yet', [line('p', 'Fix this first:'), list(plan.trouble)]);
    if (!plan.changed.length && !waiting) return show('Already published', [line('p', 'The site has this version, so there is nothing new to send.')]);
    show('Publish this post?', [line('p', 'Everyone will be able to read it at'), line('p', plan.address.replace('https://', '')), line('p', 'These files go to GitHub:'), list(plan.changed), ...(waiting ? [line('p', `${waiting === 1 ? 'One earlier commit' : `${waiting} earlier commits`} on this computer will go along:`), list(plan.waiting)] : [])], 'Publish now', async () => {
      busy('Sending it to GitHub…');
      const done = await desk.publish(slug, waiting), where = line('p', 'GitHub has it and is building the site. When that is done, the post is at ');
      where.append(link(done.address, done.address.replace('https://', '')), '.');
      await refresh(); await open(slug); show('Sent', [where, ...(done.progress ? [link(done.progress, 'Watch it being built')] : [])]);
    });
  });
}

guard(async () => {
  forgetful(); await refresh(); await framed;
  const name = new URLSearchParams(location.search).get('blog') || 'new';
  if (name === 'new') return blank();
  if (shelf.posts.some((p) => p.slug === name)) return open(name);
  blank(); say(`There is no post at /blog/${name}/, so this is a new one.`);
})();
