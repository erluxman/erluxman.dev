// "pnpm test" runs these: the build, the editor's doors, and publishing to a made-up GitHub in a temporary folder
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { frontMatter, render } from './engine/rubber-md.js';
import { here } from './library.mjs';
import { DRAWINGS, art, lines, values } from './art/drawings.js';
import { address } from './art/kit.js';

const box = mkdtempSync(join(tmpdir(), 'desk-')), work = join(box, 'work'), hub = join(box, 'hub.git'), posts = join(work, 'blog', 'posts');
const git = (...args) => execFileSync('git', args, { cwd: work, encoding: 'utf8', stdio: 'pipe' }).trim();
let server, port;
const call = (method, path, { body, headers } = {}) => new Promise((done, fail) => {
  const req = request({ host: '127.0.0.1', port, method, path, headers: { host: `localhost:${port}`, 'x-desk': 'yes', ...headers } }, (res) => { const parts = []; res.on('data', (p) => parts.push(p)).on('end', () => { const text = Buffer.concat(parts).toString(); done({ status: res.statusCode, text, json: () => JSON.parse(text) }); }); });
  req.on('error', fail); req.end(body);
});
before(async () => {
  mkdirSync(work); cpSync(here, join(work, 'blog'), { recursive: true }); writeFileSync(join(work, 'package.json'), '{"type":"module"}'); writeFileSync(join(work, 'notes.txt'), 'one\n');
  execFileSync('git', ['init', '-q', '--bare', '-b', 'main', hub]); git('init', '-q', '-b', 'main'); git('config', 'user.name', 'Test'); git('config', 'user.email', 'test@example.com'); git('config', 'commit.gpgsign', 'false');
  git('add', '.'); git('commit', '-qm', 'start'); git('remote', 'add', 'origin', hub); git('push', '-q', '-u', 'origin', 'main');
  server = await (await import(pathToFileURL(join(work, 'blog', 'editor', 'server.mjs')).href)).start(0); port = server.address().port;
});
after(() => { server.close(); server.closeAllConnections(); rmSync(box, { recursive: true, force: true }); });
const draft = (title, body = 'Hello.') => `---\ntitle: ${title}\ndate: 2027-01-02\ndraft: true\n---\n\n${body}\n`;

test('markdown can’t put code on the page', () => {
  const { html } = render('## <img src=x onerror=alert(1)>\n[a](javascript:alert(1)) ![x](x"onerror="alert(1))\n\n<script>alert(1)</script>');
  assert.ok(!/<script|<img src=x|href="javascript|"onerror=/.test(html), html);
});
test('every drawing can be changed, and its values come back from the post as they were', () => {
  const other = (f) => ({ color: 'pink', icon: 'rocket', number: f.max, choice: f.options?.at(-1), link: 'https://erluxman.dev/?a=1&b=2%3B', code: 'a: "1"\n\\n; | {}', text: 'Is it 5: "done"? # yes'.slice(0, f.max).trim() }[f.type] ?? Array.from({ length: f.max }, () => Object.fromEntries(f.cells?.map((c) => [c.key, other(c)]) ?? [])));
  for (const [name, { fields }] of Object.entries(DRAWINGS)) {
    assert.deepEqual(lines(name, values({ cover: name })), {}, `${name} writes nothing until it is changed`);
    const mine = Object.fromEntries(fields.map((f) => [f.key, other(f)])), top = Object.entries({ cover: name, ...lines(name, mine) }).map(([k, v]) => `${k}: ${v}`).join('\n');
    const { meta } = frontMatter(`---\n${top}\n---\n\nHello.\n`); assert.deepEqual(values(meta), mine, name);
    for (const html of [art({ cover: name }), art(meta), art(meta, true)]) assert.ok(!/undefined|NaN/.test(html), name);
    const links = fields.reduce((n, f) => n + (f.type === 'link' ? 1 : f.type === 'rows' ? mine[f.key].length : 0), 0), buttons = art(meta, true).match(/<a class="tap" href="https:\/\/erluxman\.dev\/\?a=1&amp;b=2%3B"/g) ?? [];
    assert.ok(links > 1 && buttons.length > 1, `${name} has buttons`); assert.ok(!/<a /.test(art(meta) + art({ cover: name }, true)), `${name} has no buttons in small copies or without links`);
  }
});
test('words in a drawing can’t put code on the page, and a value it doesn’t know falls back', () => {
  for (const [name, { fields }] of Object.entries(DRAWINGS)) {
    const bad = '"><img src=x onerror=alert(1)>', meta = Object.fromEntries(fields.map((f) => [`cover-${f.key}`, f.type === 'rows' ? Array.from({ length: f.max }, () => f.cells.map(() => bad).join(';')).join('|') : bad]));
    assert.ok(!/<img|onerror=alert\(1\)>/.test(art({ cover: name, ...meta }, true).replace(/&lt;img src=x onerror=alert\(1\)&gt;/g, '')), name);
  }
});
test('a card with one link presses like a button, and a card with two keeps both', () => {
  const html = (md) => render(md).html, one = '[x](https://a.example/)', two = `${one} and ${one}`;
  for (const [name, md] of Object.entries({ step: (t) => `1. ${t}\n2. Two\n3. Three`, card: (t) => `- **A:** ${t}\n- **B:** b`, note: (t) => `> [!TIP]\n> So ${t}`, pull: (t) => `> So ${t}`, say: (t) => `> So ${t}\n> — Someone` })) {
    assert.match(html(md(one)), new RegExp(`class="R press [\\w ]*${name}"[^]*class="over" href="https://a.example/"`)); assert.ok(!/press|over/.test(html(md(two))), name); assert.ok(!/press|over/.test(html(md('no link'))), name);
  }
  assert.match(html('[![A screen](https://a.example/a.png)](https://a.example/)'), /<figure class="R press dark frame"><a class="over" href="https:\/\/a.example\/"><picture>/);
  assert.match(html('> So [x](javascript:alert(1))'), /class="over" href="#"/); assert.deepEqual(['a.example/b', 'my-post.md', 'javascript:alert(1)', 'me@a.example', ''].map(address), ['https://a.example/b', '/blog/my-post/', null, 'mailto:me@a.example', null]);
});
test('every post is built, with no dead link or missing picture, and no editor', () => {
  const out = join(box, 'dist'); execFileSync('node', [join(here, 'build.mjs'), out]);
  const names = readdirSync(join(here, 'posts')).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)).filter((n) => existsSync(join(out, 'blog', n)));
  assert.ok(names.length > 20); assert.ok(!existsSync(join(out, 'blog', 'editor')) && !existsSync(join(out, 'blog', 'posts')));
  for (const page of ['.', ...names]) {
    const html = readFileSync(join(out, 'blog', page, 'index.html'), 'utf8');
    for (const [, address] of html.matchAll(/(?:href|src|srcset)="(\/blog\/[^"#]*)"/g)) { const file = join(out, address); assert.ok(existsSync(address.endsWith('/') ? join(file, 'index.html') : file), `${page}: ${address}`); }
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]); assert.equal(new Set(ids).size, ids.length, `${page} uses an id twice`);
  }
});
test('the editor only answers itself', async () => {
  assert.equal((await call('GET', '/api/shelf')).status, 200);
  assert.equal((await call('GET', '/api/shelf', { headers: { 'x-desk': '' } })).status, 403);
  assert.equal((await call('GET', '/', { headers: { host: 'evil.example' } })).status, 403);
  assert.equal((await call('POST', '/api/publish?slug=change-notifier&waiting=0', { headers: { origin: 'https://evil.example' } })).status, 403);
  for (const path of ['/blog/../package.json', '/blog/%2e%2e/notes.txt', '/blog/posts/../../.git/config', '/.git/config', '/blog/posts/change-notifier.md']) assert.equal((await call('GET', path)).status, 404, path);
  for (const slug of ['../x', 'a/b', 'A', '', '.']) assert.equal((await call('PUT', `/api/post?slug=${encodeURIComponent(slug)}&seen=new`, { body: draft('X') })).status, 400, slug);
  for (const name of ['../x.png', 'x.svg', 'x.html', '.png']) assert.equal((await call('PUT', `/api/picture?name=${encodeURIComponent(name)}`, { body: 'x' })).status, 400, name);
  assert.equal((await call('PUT', '/api/picture?name=x.png', { body: '<html>' })).status, 400);
});
test('a post is never written over by an old copy of it', async () => {
  const first = await call('PUT', '/api/post?slug=two-hands&seen=new', { body: draft('Two hands') }); assert.equal(first.status, 200);
  assert.equal((await call('PUT', '/api/post?slug=two-hands&seen=new', { body: draft('Other') })).status, 409);
  writeFileSync(join(posts, 'two-hands.md'), draft('Changed in another editor'));
  assert.equal((await call('PUT', `/api/post?slug=two-hands&seen=${first.json().version}`, { body: draft('Mine') })).status, 409);
  assert.match(readFileSync(join(posts, 'two-hands.md'), 'utf8'), /another editor/);
});
test('publishing sends the post and its picture, and nothing else', async () => {
  const gif = Buffer.concat([Buffer.from('GIF89a'), Buffer.from([2, 0, 3, 0]), Buffer.alloc(20)]);
  const { name, sizes } = (await call('PUT', '/api/picture?name=My-Shot.gif', { body: gif })).json(); assert.equal(name, 'my-shot.gif'); assert.deepEqual(sizes['/blog/media/my-shot.gif'], { w: 2, h: 3 });
  await call('PUT', '/api/post?slug=first-try&seen=new', { body: draft('First "try"', '![A shot](../media/my-shot.gif)') });
  writeFileSync(join(work, 'notes.txt'), 'mine, unfinished\n'); git('add', 'notes.txt'); // other work, even staged, stays here
  // someone else pushed in the meantime
  const other = join(box, 'other'); execFileSync('git', ['clone', '-q', hub, other]); writeFileSync(join(other, 'theirs.txt'), 'x'); for (const a of [['add', '.'], ['-c', 'user.name=O', '-c', 'user.email=o@example.com', 'commit', '-qm', 'theirs'], ['push', '-q']]) execFileSync('git', a, { cwd: other, stdio: 'pipe' });
  const plan = (await call('GET', '/api/plan?slug=first-try')).json(); assert.deepEqual(plan.trouble, []); assert.deepEqual(plan.changed.sort(), ['blog/media/my-shot.gif', 'blog/posts/first-try.md']); assert.deepEqual(plan.waiting, []);
  const sent = await call('POST', '/api/publish?slug=first-try&waiting=0'); assert.equal(sent.status, 200, sent.text);
  const at = (...a) => execFileSync('git', a, { cwd: hub, encoding: 'utf8' }).trim();
  assert.equal(at('log', '-1', '--format=%s', 'main'), 'Publish "First "try""'); assert.deepEqual(at('show', '--name-only', '--format=', 'main').split('\n').sort(), ['blog/media/my-shot.gif', 'blog/posts/first-try.md']);
  assert.ok(!/draft:/.test(at('show', 'main:blog/posts/first-try.md'))); assert.equal(at('show', 'main:notes.txt'), 'one'); assert.equal(at('show', 'main:theirs.txt'), 'x');
  assert.equal(readFileSync(join(work, 'notes.txt'), 'utf8'), 'mine, unfinished\n'); assert.ok(existsSync(join(posts, 'two-hands.md')));
  assert.equal((await call('POST', '/api/publish?slug=first-try&waiting=0')).status, 400); // nothing new
});
test('publishing stops when something is wrong', async () => {
  await call('PUT', '/api/post?slug=no-picture&seen=new', { body: draft('No picture', '![x](../media/nope.png)') });
  assert.match((await call('GET', '/api/plan?slug=no-picture')).json().trouble.join(), /nope\.png/); assert.equal((await call('POST', '/api/publish?slug=no-picture&waiting=0')).status, 400);
  git('commit', '-qam', 'earlier work'); // a commit that would go along has to be agreed to
  await call('PUT', '/api/post?slug=second&seen=new', { body: draft('Second') });
  assert.deepEqual((await call('GET', '/api/plan?slug=second')).json().waiting, ['earlier work']); assert.equal((await call('POST', '/api/publish?slug=second&waiting=0')).status, 409);
  git('switch', '-qc', 'side'); assert.match((await call('GET', '/api/plan?slug=second')).json().trouble.join(), /git switch main/); git('switch', '-q', 'main');
  assert.equal((await call('POST', '/api/publish?slug=second&waiting=1')).status, 200);
});
