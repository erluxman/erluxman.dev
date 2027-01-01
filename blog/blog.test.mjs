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
import { connect, KEY_PAGE, keyRing } from './editor/desk-github.js';
import { pretendGitHub } from './editor/pretend-github.js';
import { SITE } from './pages.js';

const box = mkdtempSync(join(tmpdir(), 'desk-')), work = join(box, 'work'), hub = join(box, 'hub.git'), posts = join(work, 'blog', 'posts');
const git = (...args) => execFileSync('git', args, { cwd: work, encoding: 'utf8', stdio: 'pipe' }).trim();
let server, port;
const call = (method, path, { body, headers } = {}) => new Promise((done, fail) => {
  const req = request({ host: '127.0.0.1', port, method, path, headers: { host: `localhost:${port}`, 'x-desk': 'yes', ...headers } }, (res) => { const parts = []; res.on('data', (p) => parts.push(p)).on('end', () => { const text = Buffer.concat(parts).toString(); done({ status: res.statusCode, text, json: () => JSON.parse(text) }); }); });
  req.on('error', fail); req.end(body);
});
before(async () => {
  mkdirSync(work); cpSync(here, join(work, 'blog'), { recursive: true }); cpSync(join(here, '..', 'home'), join(work, 'home'), { recursive: true }); writeFileSync(join(work, 'package.json'), '{"type":"module"}'); writeFileSync(join(work, 'notes.txt'), 'one\n');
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
test('the whole site is built, with no dead link, missing picture or unfinished piece', () => {
  const out = join(box, 'dist'); execFileSync('node', [join(here, '..', 'build.mjs'), out]);
  const names = readdirSync(join(here, 'posts')).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)).filter((n) => existsSync(join(out, 'blog', n)));
  assert.ok(names.length > 20); assert.ok(!existsSync(join(out, 'blog', 'posts')));
  for (const page of ['.', 'blog', 'blog/write', 'blog/editor/look', ...names.map((n) => `blog/${n}`)]) {
    const html = readFileSync(join(out, page, 'index.html'), 'utf8');
    for (const [, address] of html.matchAll(/(?:href|src|srcset)="(\/[^"#?]*)"/g)) { const file = join(out, address); assert.ok(existsSync(address.endsWith('/') ? join(file, 'index.html') : file), `${page}: ${address}`); }
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]); assert.equal(new Set(ids).size, ids.length, `${page} uses an id twice`);
  }
  assert.ok(!/to fill in|undefined|lorem|PowerDeck/i.test(readFileSync(join(out, 'index.html'), 'utf8')));
  for (const js of ['blog/editor/editor.js', 'blog/editor/studio.js', 'blog/editor/desk-github.js', 'blog/pages.js', 'blog/check.js', 'blog/art/drawings.js', 'blog/art/kit.js', 'blog/blog.js', 'home/home.js']) for (const [, from] of readFileSync(join(out, js), 'utf8').matchAll(/^import .*? from '([^']+)'/gm)) assert.ok(existsSync(from.startsWith('/') ? join(out, from) : join(out, js, '..', from)), `${js}: ${from}`);
});
test('the form on the site holds no key, no draft and nothing of the local server', () => {
  const out = join(box, 'dist', 'blog'); assert.deepEqual(readdirSync(join(out, 'editor')).sort(), ['desk-github.js', 'editor.css', 'editor.js', 'look', 'studio.js']);
  const form = readFileSync(join(out, 'write', 'index.html'), 'utf8'); assert.match(form, /name="robots" content="noindex"/); assert.match(form, /script-src 'self'; /); assert.match(form, /connect-src 'self' https:\/\/api\.github\.com;/); assert.ok(!/<script>/.test(form));
  for (const file of readdirSync(out, { recursive: true }).filter((f) => /\.(js|html|json|css)$/.test(f))) assert.ok(!/gh[pousr]_\w{20}|github_pat_\w{10}/.test(readFileSync(join(out, file), 'utf8')), file);
  assert.ok(!JSON.parse(readFileSync(join(out, 'write', 'shelf.json'), 'utf8')).posts.some((p) => p.draft || p.source));
  const ask = new URL(KEY_PAGE); assert.equal(ask.host, 'github.com'); assert.deepEqual([...ask.searchParams.keys()].filter((k) => !['name', 'description', 'target_name', 'expires_in'].includes(k)), ['contents', 'pull_requests']);
  for (const [, file] of readFileSync(join(out, 'index.html'), 'utf8').matchAll(/href="([^"]*write[^"]*)"/g)) assert.fail(`The blog links to the form: ${file}`);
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

/* ---------- pull requests ---------- */
const inHub = (...a) => execFileSync('git', a, { cwd: hub, encoding: 'utf8', stdio: 'pipe' }).trim();
test('on your own computer a pull request gets its own branch, and your files and branch stay as they were', async () => {
  const png = Buffer.concat([Buffer.from([0x89]), Buffer.from('PNG\r\n\x1a\n', 'latin1'), Buffer.alloc(8), Buffer.from([0, 0, 0, 4, 0, 0, 0, 5])]), main = inHub('rev-parse', 'main');
  const { name } = (await call('PUT', '/api/picture?name=Plan.png', { body: png })).json();
  await call('PUT', '/api/post?slug=by-request&seen=new', { body: draft('By request', `![A plan](../media/${name})`) });
  writeFileSync(join(work, 'notes.txt'), 'still mine\n'); git('add', 'notes.txt'); const before = [git('rev-parse', 'HEAD'), git('status', '--porcelain')];
  const ask = (await call('GET', '/api/proposal?slug=by-request')).json(); assert.deepEqual(ask, { trouble: [], changed: ['blog/posts/by-request.md', 'blog/media/plan.png'], into: 'main', pull: null });
  const done = await call('POST', '/api/propose?slug=by-request'); assert.equal(done.status, 200, done.text); assert.equal(done.json().branch, 'post/by-request');
  assert.deepEqual([git('rev-parse', 'HEAD'), git('status', '--porcelain')], before); assert.equal(inHub('rev-parse', 'main'), main);
  assert.deepEqual(inHub('diff', '--name-only', 'main', 'post/by-request').split('\n'), ['blog/media/plan.png', 'blog/posts/by-request.md']); assert.ok(!/draft:/.test(inHub('show', 'post/by-request:blog/posts/by-request.md')));
  // a second version goes on the same branch, on top of the first
  let seen = (await call('GET', '/api/post?slug=by-request')).json().version; await call('PUT', `/api/post?slug=by-request&seen=${seen}`, { body: draft('By request', 'Better words.') });
  assert.equal((await call('POST', '/api/propose?slug=by-request')).status, 200); assert.equal(inHub('rev-list', '--count', 'main..post/by-request'), '2');
  // it is merged on GitHub, and this computer catches up
  git('commit', '-qm', 'notes', '--', 'notes.txt'); git('push', '-q', 'origin', 'main'); const other = join(box, 'merger'); execFileSync('git', ['clone', '-q', hub, other]); for (const a of [['-c', 'user.name=O', '-c', 'user.email=o@example.com', 'merge', '-q', '--no-ff', '-m', 'merged', 'origin/post/by-request'], ['push', '-q']]) execFileSync('git', a, { cwd: other, stdio: 'pipe' });
  const now = await call('POST', '/api/latest'); assert.equal(now.status, 200, now.text); assert.equal(git('rev-parse', 'HEAD'), inHub('rev-parse', 'main')); assert.ok(!/draft:/.test(readFileSync(join(posts, 'by-request.md'), 'utf8'))); assert.ok(existsSync(join(posts, 'two-hands.md')));
  // a later change gets a branch of its own, and an older copy never goes over a newer one
  seen = (await call('GET', '/api/post?slug=by-request')).json().version; await call('PUT', `/api/post?slug=by-request&seen=${seen}`, { body: draft('By request', 'Third.') });
  assert.equal((await call('POST', '/api/propose?slug=by-request')).json().branch, 'post/by-request-pr2');
  execFileSync('git', ['pull', '-q'], { cwd: other }); writeFileSync(join(other, 'blog', 'posts', 'second.md'), 'newer\n'); for (const a of [['-c', 'user.name=O', '-c', 'user.email=o@example.com', 'commit', '-qam', 'newer'], ['push', '-q']]) execFileSync('git', a, { cwd: other, stdio: 'pipe' });
  seen = (await call('GET', '/api/post?slug=second')).json().version; await call('PUT', `/api/post?slug=second&seen=${seen}`, { body: draft('Second', 'Old hands') });
  assert.match((await call('POST', '/api/propose?slug=second')).text, /newer version/);
  const clash = await call('POST', '/api/latest'); assert.equal(clash.status, 409); assert.match(readFileSync(join(posts, 'second.md'), 'utf8'), /Old hands/);
});
test('before the blog is on main, a pull request goes into the branch that has it', async () => {
  const far = join(box, 'early.git'), near = join(box, 'early'); execFileSync('git', ['init', '-q', '--bare', '-b', 'main', far]); execFileSync('git', ['clone', '-q', far, near], { stdio: 'pipe' });
  const g = (...a) => execFileSync('git', ['-c', 'user.name=T', '-c', 'user.email=t@example.com', ...a], { cwd: near, encoding: 'utf8', stdio: 'pipe' }).trim();
  writeFileSync(join(near, 'package.json'), '{"type":"module"}'); g('add', '.'); g('commit', '-qm', 'start'); g('push', '-q', 'origin', 'HEAD:main'); g('switch', '-qc', 'drawings'); for (const d of ['blog', 'home']) cpSync(join(here, '..', d), join(near, d), { recursive: true }); g('add', '.'); g('commit', '-qm', 'the blog'); g('push', '-q', 'origin', 'drawings'); g('config', 'user.name', 'T'); g('config', 'user.email', 't@example.com');
  const early = await (await import(pathToFileURL(join(near, 'blog', 'editor', 'server.mjs')).href)).start(0), there = port; port = early.address().port;
  try {
    await call('PUT', '/api/post?slug=early&seen=new', { body: draft('Early') }); const done = await call('POST', '/api/propose?slug=early'); assert.equal(done.status, 200, done.text);
    assert.equal((await call('GET', '/api/proposal?slug=early')).json().into, 'drawings'); assert.equal(execFileSync('git', ['diff', '--name-only', 'drawings', 'post/early'], { cwd: far, encoding: 'utf8' }).trim(), 'blog/posts/early.md');
  } finally { port = there; early.close(); early.closeAllConnections(); }
});

const KEY = `github_pat_${'a1B2'.repeat(12)}`;
function onTheSite({ files = { 'blog/posts/old.md': '---\ntitle: Old\ndate: 2026-01-02\n---\n\nOld — “words”.\n', 'notes.txt': 'x' }, here: place = SITE.address, hub: given } = {}) {
  const hub2 = given ?? pretendGitHub({ repo: SITE.repository, key: KEY, files }), rooms = { drafts: new Map(), pictures: new Map() }, mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; }, key = keyRing(mem(), mem());
  const store = { all: async (r) => [...rooms[r]], get: async (r, k) => rooms[r].get(k), put: async (r, k, v) => { rooms[r].set(k, v); }, drop: async (r, k) => { rooms[r].delete(k); } };
  const net = async (address, more) => (address === '/blog/write/shelf.json' ? Response.json({ posts: [{ slug: 'old', title: 'Old', date: '2026-01-02', minutes: 1 }], covers: {}, sizes: { '/blog/media/there.png': { w: 1, h: 1 } } }) : hub2.fetch(address, more));
  return { hub: hub2, rooms, key, desk: connect({ net, store, key, measure: async () => ({ w: 4, h: 5 }), here: place }) };
}
test('on the site nothing is sent without a key, and only GitHub hears the key', async () => {
  const { hub: gh, key, desk } = onTheSite(); await desk.shelf(); await desk.keep('mine', draft('Mine'), 'new');
  await assert.rejects(desk.propose('mine'), /key/); assert.ok(gh.calls.every(([method, , auth]) => method === 'GET' && !auth));
  for (const bad of ['', 'ghp_abcdefghijklmnopqrstuvwxyz0123456789', 'github_pat_', `${KEY} x`]) assert.throws(() => key.set(bad)); // a key for everything is turned away
  key.set(KEY.replace('a1B2', 'zzzz')); await assert.rejects(desk.propose('mine'), /didn’t accept/); assert.equal(key.get(), null); assert.deepEqual([...gh.refs.keys()], ['main']);
  const copy = onTheSite({ here: 'https://drawings.erluxman-dev.pages.dev' }); await copy.desk.shelf(); await copy.desk.keep('mine', draft('Mine'), 'new'); assert.match((await copy.desk.proposal('mine')).trouble.join(), /only be sent from erluxman\.dev/);
});
test('on the site a post and its picture become one pull request, and main stays as it was', async () => {
  const { hub: gh, rooms, key, desk } = onTheSite(); await desk.shelf(); key.set(KEY); const main = gh.refs.get('main'), shot = new Blob([new Uint8Array([1, 2, 250])], { type: 'image/png' });
  assert.equal((await desk.picture('there.png', shot)).name, 'there-2.png'); assert.match(desk.show('<img src="/blog/media/there-2.png"><img src="/blog/media/there.png">'), /src="blob:[^"]+"><img src="\/blog\/media\/there\.png"/);
  await assert.rejects(desk.keep('old', draft('Old'), 'new'), /already there/); await assert.rejects(desk.keep('../x', draft('X'), 'new'));
  await assert.rejects(desk.keep('café', draft('X'), 'new'));
  await desk.keep('mine', draft('Mine — “new”', '![A](../media/there-2.png)'), 'new');
  assert.deepEqual((await desk.proposal('mine')).changed, ['blog/posts/mine.md', 'blog/media/there-2.png']);
  const one = await desk.propose('mine'); assert.deepEqual(one, { address: `https://github.com/${SITE.repository}/pull/9`, number: 9, again: false });
  assert.equal(gh.refs.get('main'), main); assert.deepEqual(gh.list('post/mine').sort(), ['blog/media/there-2.png', 'blog/posts/mine.md', 'blog/posts/old.md', 'notes.txt']); const went = new TextDecoder().decode(gh.read('post/mine', 'blog/posts/mine.md')); assert.ok(went.includes('Mine — “new”') && !/draft:/.test(went)); assert.deepEqual([...gh.read('post/mine', 'blog/media/there-2.png')], [1, 2, 250]);
  assert.deepEqual([rooms.drafts.size, rooms.pictures.size], [0, 0]); assert.ok((await desk.shelf()).posts.find((p) => p.slug === 'mine').waiting);
  // from another browser: the post opens as it stands in the pull request, and a change goes on top of it
  const later = onTheSite({ hub: gh }); await later.desk.shelf(); later.key.set(KEY); const opened = await later.desk.post('mine'); assert.match(opened.note, /pull request 9/); assert.ok(later.desk.show('"/blog/media/there-2.png"').startsWith('"blob:'));
  await later.desk.keep('mine', opened.source.replace('Mine', 'Mine, better'), opened.version); const two = await later.desk.propose('mine'); assert.deepEqual([two.number, two.again, gh.pulls.length], [9, true, 1]);
  // the first browser still has the older version, and can't write over the newer one
  const stale = await desk.keep('mine', draft('Stale'), 'x'); assert.ok(stale); await assert.rejects(desk.propose('mine'), /changed on GitHub/); await desk.discard('mine');
  gh.merge(9); await desk.shelf(); const again = await desk.post('mine'); await desk.keep('mine', again.source.replace('better', 'best'), again.version); const three = await desk.propose('mine'); assert.deepEqual([three.number, gh.pulls[1].head, gh.pulls[1].title], [10, 'post/mine-pr2', 'Changed post: Mine, best — “new”']);
});
test('on the site a changed post keeps its letters, and a try that stopped halfway goes on', async () => {
  const { hub: gh, key, desk } = onTheSite(); await desk.shelf(); key.set(KEY); const old = await desk.post('old'); assert.match(old.source, /Old — “words”\./);
  await desk.keep('old', old.source.replace('words', 'new words'), old.version); gh.broken = true; await assert.rejects(desk.propose('old'), /Pull requests set to Read and write/); assert.ok(gh.refs.has('post/old'));
  gh.broken = false; const done = await desk.propose('old'); assert.equal(done.number, 9); assert.equal(gh.pulls[0].title, 'Changed post: Old'); await assert.rejects(desk.propose('old'), /nothing new/);
  const late = onTheSite(); await late.desk.shelf(); late.key.set(KEY); const was = await late.desk.post('old'); await late.desk.keep('old', was.source.replace('words', 'mine'), was.version); await late.hub.write('main', 'blog/posts/old.md', 'theirs'); await assert.rejects(late.desk.propose('old'), /changed on GitHub since/); assert.deepEqual([...late.hub.refs.keys()], ['main']);
});
test('every page has a picture to show beside a link, and the picture is there', () => {
  const root = join(here, '..'), site = join(root, 'dist');
  execFileSync('node', ['build.mjs'], { cwd: root, stdio: 'pipe' });
  const pages = ['', 'blog', ...readdirSync(join(here, 'posts')).map((f) => join('blog', f.replace(/\.md$/, '')))].filter((p) => existsSync(join(site, p, 'index.html')));
  assert.ok(pages.length > 20);
  for (const p of [...pages, 'work']) { const [, image] = readFileSync(join(site, p, 'index.html'), 'utf8').match(/property="og:image" content="https:\/\/erluxman\.dev([^"]+)"/) ?? []; assert.ok(image && existsSync(join(site, image)), `${p || 'home'}: ${image}`); }
});
test('a finished page carries its styles, and its pictures and fonts have a fingerprint and are there', () => {
  const site = join(here, '..', 'dist');
  for (const p of ['', 'work', 'blog', 'blog/change-notifier']) {
    const html = readFileSync(join(site, p, 'index.html'), 'utf8');
    assert.ok(!html.includes('rel="stylesheet"') && html.includes('<style>'), p);
    const files = [...html.matchAll(/(?<!erluxman\.dev)(\/(?:home\/img|blog\/(?:assets|covers|media))\/[\w.-]+)(\?v=[0-9a-f]{8})?/g)];
    assert.ok(files.length > 5); for (const [, file, mark] of files) assert.ok(mark && existsSync(join(site, file)), `${p}: ${file}`);
  }
});
test('the email address and the phone number stand on the page only as codes', () => {
  const html = readFileSync(join(here, '..', 'dist', 'index.html'), 'utf8');
  assert.ok(html.includes('href="&#109;&#97;&#105;&#108;&#116;&#111;&#58;')); assert.ok(!/mailto:|tel:|\w@\w+\.\w/.test(html));
});
test('search engines get a list of every page, and the list is right', () => {
  const site = join(here, '..', 'dist'), list = [...readFileSync(join(site, 'sitemap.xml'), 'utf8').matchAll(/<loc>https:\/\/erluxman\.dev([^<]+)</g)].map(([, path]) => path);
  assert.ok(list.length > 20 && list.includes('/work/')); for (const path of list) assert.ok(existsSync(join(site, path, 'index.html')), path);
  assert.match(readFileSync(join(site, 'robots.txt'), 'utf8'), /^User-agent: \*\nAllow: \/\n/);
});
test('height and motion are set in one file, and every page reads it', () => {
  const read = (f) => readFileSync(join(here, f), 'utf8'), feel = read('feel.css'), css = read('engine/rubber-md.css') + read('art/art.css'), motion = read('motion.js') + read('motion.css');
  assert.equal(css.split('var(--k)').length, 2); assert.ok(css.split('var(--e)').length > 300); // no color keeps a height of its own
  const all = css + read('blog.css') + read('editor/editor.css') + read('motion.css') + readFileSync(join(here, '..', 'home', 'home.css'), 'utf8');
  for (const [, shadow] of all.matchAll(/box-shadow:([^;}]+)/g)) assert.ok(/var\(--(e|lift)\)/.test(shadow) || /^0 0 0 |^none/.test(shadow), shadow); // only plain outlines have a size of their own
  const names = [...feel.matchAll(/--([a-z-]+):/g)].map((m) => m[1]); assert.equal(names.length, 10); for (const name of names) assert.ok(css.includes(`var(--${name}`) || motion.includes(`feel('${name}')`) || motion.includes(`var(--${name})`), name);
  const site = join(here, '..', 'dist'), set = /--lift:([\d.]+)/, value = feel.match(set)[1];
  for (const page of ['index.html', 'work/index.html', 'blog/index.html', 'blog/week-10-100-days-of-flutter/index.html']) assert.equal(readFileSync(join(site, page), 'utf8').match(set)?.[1], value, page);
  for (const page of ['blog/write/index.html', 'blog/editor/look/index.html']) assert.match(readFileSync(join(site, page), 'utf8'), /\/blog\/feel\.css/); assert.ok(existsSync(join(site, 'blog', 'feel.css')));
  assert.ok(!/--(lift|breath|arrive)[a-z-]*:/.test(css + motion + read('blog.css') + read('editor/editor.css') + readFileSync(join(here, '..', 'home', 'home.css'), 'utf8')));
});
test('the robot is the same on every page, and no page restyles it', () => {
  const read = (f) => readFileSync(join(here, f), 'utf8'), js = read('motion.js'), css = read('motion.css'), site = join(here, '..', 'dist');
  const names = [...new Set([...js.slice(js.indexOf("pet.innerHTML")).split('document.body.append')[0].matchAll(/class="([^"$]+)"/g)].flatMap((m) => m[1].split(' ')))].filter((n) => !['R', 'orange', 'white', 'dark', 'up', 'down', 'i'].includes(n));
  assert.ok(names.length >= 5); for (const name of names) assert.ok(name.startsWith('buddy-'), name); // a name of its own, so a page's card can't change it
  for (const f of ['../home/home.css', 'blog.css', 'engine/rubber-md.css', 'art/art.css']) assert.doesNotMatch(read(f), /\.buddy/, f);
  const robot = css.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((l) => l.startsWith('.buddy')); for (const page of ['index.html', 'work/index.html', 'blog/index.html', 'blog/change-notifier/index.html']) { const html = readFileSync(join(site, page), 'utf8'); for (const line of robot) assert.ok(html.includes(line), page); }
});
