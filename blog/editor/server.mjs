// The whole site on this computer only, at http://localhost:4321, at the same addresses as on the web: the home page, the blog, and the form for posts.
// Here the form edits the markdown files in blog/posts and sends them with the git sign-in this computer already has. This file is not part of the built site.
import { execFile, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { frontMatter } from '../engine/rubber-md.js';
import { home, work } from '../../home/home.mjs';
import { live, PICTURE, SLUG } from '../check.js';
import { article, front, page, shareName, SITE, TO_FORM } from '../pages.js';
import { check, covers, here, library, pictures, postFile, published } from '../library.mjs';

const root = join(here, '..'), desk = dirname(fileURLToPath(import.meta.url)), run = promisify(execFile);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.avif': 'image/avif', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const LIMIT = 30 * 1024 * 1024, BRANCH = 'main';
class Stop extends Error { constructor(message, status = 400) { super(message); this.status = status; } }

/* ---------- git: only ever the post and its own pictures ---------- */
const git = (...args) => gitWith({}, ...args);
const gitWith = async ({ input, env }, ...args) => {
  try { const job = run('git', args, { cwd: root, maxBuffer: 1 << 24, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_EDITOR: 'true', ...env } }); if (input !== undefined) job.child.stdin.end(input); return (await job).stdout.trim(); }
  catch (error) { throw new Stop((error.stderr || error.message).trim().split('\n').slice(-4).join('\n'), 502); }
};
const files = (slug, source) => [`blog/posts/${slug}.md`, ...check(slug, source).pictures.flatMap((name) => { const still = name.replace(/\.(webp|gif)$/, '-still.webp'); return [name, ...(still !== name && existsSync(join(here, 'media', still)) ? [still] : [])]; }).map((name) => `blog/media/${name}`)];
const read = (slug) => { if (!SLUG.test(slug) || !existsSync(postFile(slug))) throw new Stop('There is no such post.', 404); return readFileSync(postFile(slug), 'utf8'); };

/* what publishing this post would do, without doing it */
async function plan(slug) {
  const source = read(slug), { trouble } = check(slug, source), branch = await git('rev-parse', '--abbrev-ref', 'HEAD');
  if (branch !== BRANCH) trouble.push(`The repository is on the branch "${branch}". Switch to ${BRANCH} first: git switch ${BRANCH}`);
  const staged = await git('diff', '--cached', '--name-only');
  if (existsSync(join(root, '.git', 'MERGE_HEAD')) || existsSync(join(root, '.git', 'rebase-merge'))) trouble.push('A merge or rebase is half done in this repository. Finish it first.');
  await git('fetch', 'origin', BRANCH);
  const waiting = (await git('log', '--format=%s', `origin/${BRANCH}..HEAD`)).split('\n').filter(Boolean);
  const changed = (await git('status', '--porcelain', '-uall', '--', ...files(slug, source))).split('\n').filter(Boolean).map((line) => line.replace(/^.{1,2}\s+/, ''));
  if (live(source) !== source && !changed.includes(`blog/posts/${slug}.md`)) changed.push(`blog/posts/${slug}.md`);
  return { trouble, changed, waiting, staged: staged ? staged.split('\n').length : 0, address: `${SITE.address}/blog/${slug}/` };
}
let busy = false;
async function publish(slug, agreed) {
  if (busy) throw new Stop('Another post is being published right now.', 409);
  busy = true;
  try {
    const { trouble, changed, waiting } = await plan(slug);
    if (trouble.length) throw new Stop(trouble.join('\n'));
    if (waiting.length !== agreed) throw new Stop('The repository changed since you looked. Press Publish again.', 409);
    if (!changed.length && !waiting.length) throw new Stop('This post is already published, with nothing new in it.');
    const before = read(slug), source = live(before), isNew = !(await git('ls-tree', '--name-only', `origin/${BRANCH}`, '--', `blog/posts/${slug}.md`));
    if (source !== before) save(postFile(slug), source);
    const mine = files(slug, source);
    if (changed.length) {
      await git('add', '--', ...mine);
      try { await git('commit', '--only', '-m', `${isNew ? 'Publish' : 'Update'} "${frontMatter(source).meta.title}"`, '--', ...mine); }
      catch (error) { if (source !== before) save(postFile(slug), before); throw error; }
    }
    try { await git('pull', '--rebase', '--autostash', 'origin', BRANCH); }
    catch (error) { await git('rebase', '--abort').catch(() => {}); throw new Stop(`Your post is saved and committed on this computer, but GitHub has changes that clash with it.\n${error.message}`, 502); }
    try { await git('push', 'origin', `HEAD:${BRANCH}`); }
    catch (error) { throw new Stop(`Your post is saved and committed on this computer, but GitHub didn’t take it.\n${error.message}`, 502); }
    const remote = (await git('remote', 'get-url', 'origin')).match(/github\.com[:/]([\w.-]+\/[\w.-]+?)(?:\.git)?$/);
    return { address: `${SITE.address}/blog/${slug}/`, progress: remote ? `https://github.com/${remote[1]}/actions` : null, version: version(slug) };
  } finally { busy = false; }
}

/* ---------- a pull request: the post goes on a branch of its own, without touching the files or the branch you are on ---------- */
const idOf = (ref, path) => git('rev-parse', '--verify', '--quiet', `${ref}:${path}`).catch(() => null);
const gh = async (...args) => { try { return (await run('gh', args, { cwd: root, env: { ...process.env, GH_PROMPT_DISABLED: '1' } })).stdout.trim(); } catch { return null; } }; // GitHub's own command line, where it is installed and signed in
const repository = async () => (await git('remote', 'get-url', 'origin')).match(/github\.com[:/]([\w.-]+\/[\w.-]+?)(?:\.git)?$/)?.[1] ?? null;
const notes = async () => resolve(root, await git('rev-parse', '--git-path', 'posts-sent.json')); // which version of a post this computer sent last
const sent = async () => { try { return JSON.parse(readFileSync(await notes(), 'utf8')); } catch { return {}; } };
const keepBlob = (path, data) => gitWith({ input: data }, 'hash-object', '-w', '--stdin', '--path', path);
const outgoing = (path) => { const data = readFileSync(join(root, path)); return path.endsWith('.md') ? live(data.toString('utf8')) : data; };

/* main, or, as long as the blog itself isn't on main yet, the branch you are on */
async function target() {
  await git('fetch', 'origin', BRANCH);
  if (await idOf(`origin/${BRANCH}`, 'blog/posts')) return BRANCH;
  const mine = await git('rev-parse', '--abbrev-ref', 'HEAD');
  if (mine !== 'HEAD' && mine !== BRANCH) { await git('fetch', 'origin', `+refs/heads/${mine}:refs/remotes/origin/${mine}`).catch(() => {}); if (await idOf(`origin/${mine}`, 'blog/posts')) return mine; }
  throw new Stop('The blog isn’t on GitHub yet, so there is nothing a pull request could go into.');
}
async function branchFor(slug, into) {
  await git('fetch', '--prune', 'origin', `+refs/heads/post/${slug}*:refs/remotes/origin/post/${slug}*`);
  for (let n = 1; ; n++) {
    const name = `post/${slug}${n > 1 ? `-pr${n}` : ''}`, tip = await git('rev-parse', '--verify', '--quiet', `origin/${name}`).catch(() => null);
    const all = JSON.parse(await gh('pr', 'list', '--head', name, '--state', 'all', '--json', 'number,state,url') || 'null'), pull = all?.find((p) => p.state === 'OPEN');
    if (tip && pull) return { name, tip, pull };
    const over = all ? all.length : tip && await idOf(tip, `blog/posts/${slug}.md`) === await idOf(`origin/${into}`, `blog/posts/${slug}.md`); // merged or closed
    if (!over) return { name, tip };
  }
}
async function proposal(slug) {
  const source = live(read(slug)), { trouble } = check(slug, source), into = await target(), where = await branchFor(slug, into), from = where.tip ?? `origin/${into}`, tree = [], changed = [];
  for (const path of files(slug, source)) { const id = await keepBlob(path, outgoing(path)); tree.push([path, id]); if (id !== await idOf(from, path)) changed.push(path); }
  const path = `blog/posts/${slug}.md`, now = await idOf(from, path), base = await git('merge-base', 'HEAD', `origin/${into}`).catch(() => 'HEAD');
  const known = where.tip ? [(await sent())[slug]] : [await idOf('HEAD', path), await idOf(base, path)]; // what this computer last saw of the post
  if (now && now !== tree[0][1] && !known.includes(now)) trouble.push(where.tip ? `The branch ${where.name} on GitHub has a version of this post that isn’t from this computer. Merge or close its pull request first.` : 'GitHub has a newer version of this post. Press Get latest first.');
  return { trouble, changed, into, pull: where.pull?.url ?? null, tree, where, source, isNew: !(await idOf(`origin/${into}`, path)) };
}
const asking = new Set();
async function propose(slug) {
  if (asking.has(slug)) throw new Stop('This post is being sent right now.', 409);
  asking.add(slug); const desk = mkdtempSync(join(tmpdir(), 'post-'));
  try {
    const { trouble, changed, into, tree, where, source, isNew } = await proposal(slug); if (trouble.length) throw new Stop(trouble.join('\n'));
    const title = frontMatter(source).meta.title;
    if (changed.length) { // a commit made beside your files: git gets an index of its own for it
      const env = { GIT_INDEX_FILE: join(desk, 'index') }, parent = await git('rev-parse', where.tip ?? `origin/${into}`);
      await gitWith({ env }, 'read-tree', parent); for (const [path, id] of tree) await gitWith({ env }, 'update-index', '--add', '--cacheinfo', `100644,${id},${path}`);
      const commit = await git('commit-tree', await gitWith({ env }, 'write-tree'), '-p', parent, '-m', `${isNew ? 'Add' : 'Change'} the post "${title}"`);
      await git('push', 'origin', `${commit}:refs/heads/${where.name}`);
      writeFileSync(await notes(), JSON.stringify({ ...await sent(), [slug]: tree[0][1] }));
    } else if (!where.tip) throw new Stop('The site already has this version, so there is nothing to send.');
    if (where.pull) return { address: where.pull.url, number: where.pull.number, again: true };
    const name = await repository(), head = `${isNew ? 'New' : 'Changed'} post: ${title}`, body = `Sent from the form for posts.\n\n${tree.map(([path]) => `- \`${path}\``).join('\n')}\n\nMerging this puts the post at ${SITE.address}/blog/${slug}/`;
    const made = name && (await gh('pr', 'create', '--head', where.name, '--base', into, '--title', head, '--body', body))?.match(/https:\/\/github\.com\/\S+\/pull\/(\d+)/);
    if (made) return { address: made[0], number: Number(made[1]), again: false };
    return { address: name ? `https://github.com/${name}/compare/${into}...${where.name}?${new URLSearchParams({ expand: '1', title: head, body })}` : '', finish: true, branch: where.name };
  } finally { asking.delete(slug); rmSync(desk, { recursive: true, force: true }); }
}

/* brings what was merged on GitHub to this computer. A post that is on GitHub as it is here, or as it was sent from here, gives way to it */
async function latest() {
  const branch = await git('rev-parse', '--abbrev-ref', 'HEAD'); if (branch === 'HEAD') throw new Stop('The repository isn’t on a branch. Switch to main first: git switch main');
  await git('fetch', 'origin', `+refs/heads/${branch}:refs/remotes/origin/${branch}`); const up = `origin/${branch}`;
  if (await git('log', '--format=%h', `${up}..HEAD`)) throw new Stop('This computer has commits that GitHub doesn’t have yet. Send those first: git push');
  if (await git('rev-parse', 'HEAD') === await git('rev-parse', up)) return { news: false };
  const mine = await sent(), aside = mkdtempSync(join(tmpdir(), 'posts-')), moved = [];
  try {
    for (const line of (await gitWith({}, 'status', '--porcelain', '-uall', '--no-renames', '--', 'blog/posts', 'blog/media')).split('\n').filter(Boolean)) {
      const [, state, path] = line.match(/^\s*(\S+)\s+(.+)$/), there = await idOf(up, path); if (!there || path.startsWith('"') || !existsSync(join(root, path))) continue;
      const id = await keepBlob(path, outgoing(path)), slug = path.match(/^blog\/posts\/(.+)\.md$/)?.[1];
      if (id !== there && !(slug && mine[slug] === id)) continue;
      const kept = join(aside, String(moved.length)); writeFileSync(kept, readFileSync(join(root, path))); moved.push([path, kept]);
      if (state === '??') rmSync(join(root, path)); else await git('checkout', 'HEAD', '--', path);
    }
    try { await git('merge', '--ff-only', up); }
    catch (error) { for (const [path, kept] of moved) writeFileSync(join(root, path), readFileSync(kept)); throw new Stop(`GitHub has changes that clash with files on this computer, so nothing was changed.\n${error.message}`, 409); }
    return { news: true };
  } finally { rmSync(aside, { recursive: true, force: true }); }
}

/* ---------- files ---------- */
const save = (file, data) => { const half = `${file}.part`; writeFileSync(half, data); renameSync(half, file); }; // never leaves half a file behind
const version = (slug) => (existsSync(postFile(slug)) ? String(statSync(postFile(slug)).mtimeMs) : 'new');
async function body(req) {
  const parts = []; let size = 0;
  for await (const part of req) { size += part.length; if (size > LIMIT) throw new Stop('That is over 30 MB.', 413); parts.push(part); }
  return Buffer.concat(parts);
}
const looksLike = (b) => b.toString('latin1', 1, 4) === 'PNG' ? ['png'] : b.toString('latin1', 0, 3) === 'GIF' ? ['gif'] : b.toString('latin1', 8, 12) === 'WEBP' ? ['webp'] : b[0] === 0xff && b[1] === 0xd8 ? ['jpg', 'jpeg'] : b.toString('latin1', 4, 12) === 'ftypavif' ? ['avif'] : [];

const api = {
  'GET shelf': () => ({ posts: library().map(({ source, ...post }) => post), covers: covers(), sizes: pictures() }),
  'GET post': (_, { slug }) => ({ source: read(slug), version: version(slug) }),
  async 'PUT post'(req, { slug, seen }) {
    if (!SLUG.test(slug)) throw new Stop('The address may hold only small letters, numbers and hyphens.');
    const source = (await body(req)).toString('utf8');
    if (version(slug) !== seen) throw new Stop(seen === 'new' ? 'A post with this address is already there. Pick another address.' : 'This file was changed somewhere else since you opened it. Copy your text, then open the post again.', 409);
    save(postFile(slug), source); return { version: version(slug), trouble: check(slug, source).trouble };
  },
  async 'PUT picture'(req, { name }) {
    if (!PICTURE.test(name)) throw new Stop('Use a WebP, PNG, JPG, GIF or AVIF picture.');
    const data = await body(req), ext = extname(name).toLowerCase(), stem = name.slice(0, -ext.length).toLowerCase().replace(/-still$/, '');
    if (!looksLike(data).includes(ext.slice(1))) throw new Stop('That file is not the kind of picture its name says.');
    let free = stem + ext;
    for (let n = 2; existsSync(join(here, 'media', free)); n++) { if (readFileSync(join(here, 'media', free)).equals(data)) break; free = `${stem}-${n}${ext}`; }
    save(join(here, 'media', free), data); return { name: free, sizes: pictures() };
  },
  async 'PUT share'(req, { slug }) { // the picture of a drawing that other sites show beside a link
    if (!SLUG.test(slug)) throw new Stop('The address may hold only small letters, numbers and hyphens.');
    const data = await body(req);
    if (!looksLike(data).includes('webp')) throw new Stop('That is not a WebP picture.');
    save(join(here, 'media', shareName(slug)), data); return {};
  },
  'GET plan': (_, { slug }) => plan(slug),
  'POST publish': (_, { slug, waiting }) => publish(slug, Number(waiting)),
  'GET proposal': async (_, { slug }) => { const { trouble, changed, into, pull } = await proposal(slug); return { trouble, changed, into, pull }; },
  'POST propose': (_, { slug }) => propose(slug),
  'POST latest': () => latest(),
};

/* ---------- the server ---------- */
export function start(port = Number(process.env.PORT) || 4321) {
  const server = createServer(async (req, res) => {
    const send = (status, type, data) => { res.writeHead(status, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'x-frame-options': 'SAMEORIGIN', 'referrer-policy': 'no-referrer' }); res.end(data); };
    try {
      // only this computer, and only pages that this server itself sent: another website open in the browser can't reach it
      const hosts = [`localhost:${server.address().port}`, `127.0.0.1:${server.address().port}`];
      if (!hosts.includes(req.headers.host)) throw new Stop('Open this at localhost.', 403);
      const url = new URL(req.url, `http://${req.headers.host}`), path = decodeURIComponent(url.pathname), query = Object.fromEntries(url.searchParams);
      if (path.startsWith('/api/')) {
        if (req.headers['x-desk'] !== 'yes' || (req.headers.origin && !hosts.includes(req.headers.origin.replace(/^http:\/\//, '')))) throw new Stop('Not from this page.', 403);
        const act = Object.hasOwn(api, `${req.method} ${path.slice(5)}`) && api[`${req.method} ${path.slice(5)}`];
        if (!act) throw new Stop('No such thing here.', 404);
        return send(200, 'application/json', JSON.stringify(await act(req, query)));
      }
      if (req.method !== 'GET') throw new Stop('No such thing here.', 404);
      if (path === '/') return send(200, 'text/html', home(published(library())));
      if (path === '/work' || path === '/work/') return send(200, 'text/html', work());
      if (path === '/blogs' || path.startsWith('/blogs/')) { res.writeHead(302, { location: `/blog/${path.slice(7).replace(/^\/+/, '')}${url.search}` }); return res.end(); }
      if (path === '/blog/write/' || path === '/blog/write') return send(200, 'text/html', readFileSync(join(desk, 'index.html'), 'utf8').replace('<meta name="desk" content="site">', '<meta name="desk" content="computer">'));
      if (path === '/blog/editor/look/') return send(200, 'text/html', readFileSync(join(desk, 'look', 'index.html')));
      if (path === '/favicon.svg') return send(200, 'image/svg+xml', readFileSync(join(root, 'public', 'favicon.svg')));
      const place = path.match(/^\/blog\/(?:([a-z0-9-]+)\/?)?$/);
      if (place) { // the blog as it will look, drafts too
        const posts = library(), slug = place[1], post = posts.find((p) => p.slug === slug);
        if (!slug) return send(200, 'text/html', page(front(posts, covers()), { path, head: TO_FORM }));
        if (post) return send(200, 'text/html', page(article(slug, post.source, { posts, sizes: pictures(), covers: covers() }), { title: post.title, path }));
      }
      const file = normalize(join(root, path)), type = TYPES[extname(file).toLowerCase()];
      if (!(file.startsWith(here + sep) || file.startsWith(join(root, 'home') + sep)) || !type || !existsSync(file) || !statSync(file).isFile()) throw new Stop('No such page.', 404);
      send(200, type, readFileSync(file));
    } catch (error) {
      if (!(error instanceof Stop)) console.error(error);
      if (!res.headersSent) send(error.status || 500, 'application/json', JSON.stringify({ error: error instanceof Stop ? error.message : 'Something broke. The terminal says what.' }));
    }
  });
  return new Promise((done, fail) => { server.once('error', fail); server.listen(port, '127.0.0.1', () => done(server)); });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = await start().catch((error) => { console.error(error.code === 'EADDRINUSE' ? `Something is already running at http://localhost:${process.env.PORT || 4321}. Close it there first, or add PORT=4322 in front of the command.` : error); process.exit(1); });
  const address = `http://localhost:${server.address().port}`;
  console.log(`Your site is running on this computer only:\n\n  Home       ${address}/\n  Blog       ${address}/blog/\n  New post   ${address}/blog/?blog=new\n\nPress Ctrl+C here to stop it.`);
  const opener = { darwin: ['open'], win32: ['cmd', '/c', 'start', ''], linux: ['xdg-open'] }[process.platform];
  if (opener && !process.env.NO_OPEN) spawn(opener[0], [...opener.slice(1), process.argv[2] === 'write' ? `${address}/blog/write/?blog=new` : `${address}/`], { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
}
