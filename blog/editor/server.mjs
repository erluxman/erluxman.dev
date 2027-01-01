// The writing desk. "pnpm write" starts it on this computer only, at http://localhost:4321
// It edits the markdown files in blog/posts and publishes with the git sign-in this computer already has. It is not part of the built site.
import { execFile, spawn } from 'node:child_process';
import { existsSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { frontMatter } from '../engine/rubber-md.js';
import { article, front, page, shareName, SITE } from '../pages.js';
import { check, covers, here, library, PICTURE, pictures, postFile, SLUG } from '../library.mjs';

const root = join(here, '..'), desk = dirname(fileURLToPath(import.meta.url)), run = promisify(execFile);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.avif': 'image/avif', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const LIMIT = 30 * 1024 * 1024, BRANCH = 'main';
class Stop extends Error { constructor(message, status = 400) { super(message); this.status = status; } }

/* ---------- git: only ever the post and its own pictures ---------- */
const git = async (...args) => {
  try { return (await run('git', args, { cwd: root, maxBuffer: 1 << 24, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_EDITOR: 'true' } })).stdout.trim(); }
  catch (error) { throw new Stop((error.stderr || error.message).trim().split('\n').slice(-4).join('\n'), 502); }
};
const files = (slug, source) => [`blog/posts/${slug}.md`, ...check(slug, source).pictures.flatMap((name) => { const still = name.replace(/\.(webp|gif)$/, '-still.webp'); return [name, ...(still !== name && existsSync(join(here, 'media', still)) ? [still] : [])]; }).map((name) => `blog/media/${name}`)];
const read = (slug) => { if (!SLUG.test(slug) || !existsSync(postFile(slug))) throw new Stop('There is no such post.', 404); return readFileSync(postFile(slug), 'utf8'); };
const live = (source) => { const top = source.match(/^\uFEFF?---\r?\n[\s\S]*?\n---/)?.[0]; return top ? top.replace(/^draft:.*\r?\n/m, '') + source.slice(top.length) : source; }; // without its "draft" line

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
      if (path === '/') return send(200, 'text/html', readFileSync(join(desk, 'index.html')));
      if (path === '/favicon.svg') return send(200, 'image/svg+xml', readFileSync(join(root, 'public', 'favicon.svg')));
      const place = path.match(/^\/blog\/(?:([a-z0-9-]+)\/?)?$/);
      if (place) { // the blog as it will look, drafts too
        const posts = library(), slug = place[1], post = posts.find((p) => p.slug === slug);
        if (!slug) return send(200, 'text/html', page(front(posts, covers()), { path }));
        if (post) return send(200, 'text/html', page(article(slug, post.source, { posts, sizes: pictures(), covers: covers() }), { title: post.title, path }));
      }
      const file = normalize(join(root, path)), type = TYPES[extname(file).toLowerCase()];
      if (!file.startsWith(here + sep) || !type || !existsSync(file) || !statSync(file).isFile()) throw new Stop('No such page.', 404);
      send(200, type, readFileSync(file));
    } catch (error) {
      if (!(error instanceof Stop)) console.error(error);
      if (!res.headersSent) send(error.status || 500, 'application/json', JSON.stringify({ error: error instanceof Stop ? error.message : 'Something broke. The terminal says what.' }));
    }
  });
  return new Promise((done, fail) => { server.once('error', fail); server.listen(port, '127.0.0.1', () => done(server)); });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = await start().catch((error) => { console.error(error.code === 'EADDRINUSE' ? 'The editor is already running at http://localhost:4321' : error); process.exit(1); });
  const address = `http://localhost:${server.address().port}`;
  console.log(`Write your posts at ${address}\nPress Ctrl+C here to close it.`);
  const opener = { darwin: ['open'], win32: ['cmd', '/c', 'start', ''], linux: ['xdg-open'] }[process.platform];
  if (opener && !process.env.NO_OPEN) spawn(opener[0], [...opener.slice(1), address], { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
}
