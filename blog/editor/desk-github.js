// The form on the live site. It talks to GitHub straight from your browser: there is no server in between, and nothing secret in this file or on the site.
// Anyone may open the form and write. Only someone with a key to the repository can send, and GitHub itself checks that key.
// It never touches main: a post goes on a branch of its own, and a pull request asks for it.
import { check, live, PICTURE, SLUG } from '../check.js';
import { frontMatter } from '../engine/rubber-md.js';
import { shareName, SITE } from '../pages.js';

const REPO = SITE.repository, OWNER = REPO.split('/')[0], API = `https://api.github.com/repos/${REPO}`, MAIN = 'main';
export const NEED_KEY = 'This needs your GitHub key.';
/* GitHub's own page for making a key, with everything filled in but the choice of repository */
export const KEY_PAGE = `https://github.com/settings/personal-access-tokens/new?${new URLSearchParams({ name: 'Write posts on erluxman.dev', description: 'Opens pull requests with new blog posts', target_name: OWNER, expires_in: '90', contents: 'write', pull_requests: 'write' })}`;

/* the key stays in this browser: until the tab is closed, or until it runs out if you tick "Keep it" */
export function keyRing(short = sessionStorage, long = localStorage) {
  const name = 'post-key';
  return {
    get: () => short.getItem(name) || long.getItem(name),
    set(key, keep) {
      if (!/^github_pat_\w{20,}$/.test(key)) throw new Error('That is not the right kind of key. It starts with github_pat_');
      this.forget(); (keep ? long : short).setItem(name, key);
    },
    forget() { short.removeItem(name); long.removeItem(name); },
  };
}

/* drafts and their pictures, kept in this browser until they are sent */
export function drawer() {
  const open = new Promise((done, fail) => { const r = indexedDB.open('posts', 1); r.onupgradeneeded = () => { r.result.createObjectStore('drafts'); r.result.createObjectStore('pictures'); }; r.onsuccess = () => done(r.result); r.onerror = () => fail(new Error('This browser doesn’t let the form keep drafts. Try a normal window, not a private one.')); });
  const act = async (shelf, mode, job) => { const db = await open; return new Promise((done, fail) => { const r = job(db.transaction(shelf, mode).objectStore(shelf)); r.onsuccess = () => done(r.result); r.onerror = () => fail(new Error('This browser has no room left for the draft.')); }); };
  return {
    all: async (shelf) => { const [keys, values] = await Promise.all([act(shelf, 'readonly', (s) => s.getAllKeys()), act(shelf, 'readonly', (s) => s.getAll())]); return keys.map((key, n) => [key, values[n]]); },
    get: (shelf, key) => act(shelf, 'readonly', (s) => s.get(key)),
    put: (shelf, key, value) => act(shelf, 'readwrite', (s) => s.put(value, key)),
    drop: (shelf, key) => act(shelf, 'readwrite', (s) => s.delete(key)),
  };
}
const measured = async (data) => { const shot = await createImageBitmap(data), size = { w: shot.width, h: shot.height }; shot.close(); return size; };
async function base64(data) { const bytes = new Uint8Array(await data.arrayBuffer()); let text = ''; for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768)); return btoa(text); }
const words = (coded) => new TextDecoder().decode(Uint8Array.from(atob(coded.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

export function connect({ net = (...a) => fetch(...a), store = drawer(), key = keyRing(), measure = measured, here = location.origin } = {}) {
  const urls = new Map(), from = new Map(); // pictures that aren't on the site yet, and what GitHub had when a post was opened
  let shelf, pulls = [];

  async function github(method, path, body, { missing = false } = {}) {
    const mine = key.get();
    if (method !== 'GET' && !mine) throw new Error(NEED_KEY);
    const answer = await net(API + path, { method, cache: 'no-store', headers: { accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', ...(mine ? { authorization: `Bearer ${mine}` } : {}) }, body: body && JSON.stringify(body) }).catch(() => { throw new Error('GitHub can’t be reached. Your post is safe in this browser. Try again in a moment.'); });
    if (answer.status === 404 && missing) return null;
    if (answer.status === 401) { key.forget(); throw new Error('GitHub didn’t accept the key. It may have run out. Press Open pull request to put in a new one.'); }
    if (answer.ok) return answer.json();
    const { message = '' } = await answer.json().catch(() => ({}));
    if (/rate limit/i.test(message)) throw new Error('GitHub wants a short break from this address. Try again in a few minutes.');
    if (method !== 'GET' && [403, 404].includes(answer.status)) throw new Error(`Your key doesn’t allow this. It needs the repository ${REPO}, with Contents and Pull requests set to Read and write.`);
    throw new Error(`GitHub said no: ${message || answer.status}`);
  }
  const file = (slug) => `blog/posts/${slug}.md`, encode = (ref) => encodeURIComponent(ref);
  const idAt = async (ref, slug) => (await github('GET', `/contents/${file(slug)}?ref=${encode(ref)}`, null, { missing: true }))?.sha ?? null;
  const pullAddress = (pull) => `https://github.com/${REPO}/pull/${pull.number}`;
  const isPost = (pull) => pull.head.repo?.full_name === REPO && pull.head.ref.startsWith('post/');
  const waitingFor = (slug) => pulls.find((p) => new RegExp(`^post/${slug}(-pr\\d+)?$`).test(p.head.ref));

  async function add(name, data) {
    if (urls.has(name)) URL.revokeObjectURL(urls.get(name));
    urls.set(name, URL.createObjectURL(data)); shelf.sizes = { ...shelf.sizes, [`/blog/media/${name}`]: await measure(data).catch(() => ({})) };
  }
  /* the branch for a post: the one whose pull request is open, or else a new one */
  async function branch(slug) {
    for (let n = 1; ; n++) {
      const name = `post/${slug}${n > 1 ? `-pr${n}` : ''}`, all = (await github('GET', `/pulls?state=all&head=${encode(`${OWNER}:${name}`)}`)).filter((p) => p.head.repo?.full_name === REPO), pull = all.find((p) => p.state === 'open');
      if (pull) return { name, pull, tip: pull.head.sha };
      const ref = await github('GET', `/git/ref/heads/${name}`, null, { missing: true });
      if (!ref && !all.length) return { name, tip: null };
      if (ref && !all.length) return { name, tip: ref.object.sha }; // a try that stopped halfway
    }
  }
  const files = async (slug, source) => {
    const { trouble, pictures } = check(slug, source, shelf), fresh = [];
    for (const name of pictures) { const data = await store.get('pictures', name); if (data) fresh.push([name, data]); }
    return { trouble, fresh, names: [file(slug), ...fresh.map(([name]) => `blog/media/${name}`)] };
  };

  return {
    place: 'site', saved: 'Saved in this browser. Nobody else sees it until you send it.', draft: 'A new post, kept in this browser until you send it.', key, keyPage: KEY_PAGE, repository: REPO,
    /* pictures that aren't on the site yet are shown from this browser */
    show: (html) => html.replace(/\/blog\/media\/([\w.-]+)/g, (all, name) => urls.get(name) ?? all),
    async shelf() {
      if (!shelf) {
        const answer = await net('/blog/write/shelf.json', { cache: 'no-cache' }); if (!answer.ok) throw new Error('The list of posts can’t be read. Load the page again.');
        shelf = await answer.json(); for (const [name, data] of await store.all('pictures')) await add(name, data);
        shelf.onSite = shelf.posts;
      }
      pulls = (await github('GET', '/pulls?state=open&per_page=100').catch(() => [])).filter(isPost);
      const drafts = (await store.all('drafts')).map(([slug, d]) => ({ slug, minutes: 1, ...frontMatter(d.source).meta, draft: true })), known = new Set(drafts.map((d) => d.slug));
      const asked = pulls.map((p) => ({ slug: p.head.ref.slice(5).replace(/-pr\d+$/, ''), title: p.title.replace(/^(New|Changed) post: /, ''), minutes: 1, waiting: true })).filter((p) => !known.has(p.slug)); for (const p of asked) known.add(p.slug);
      shelf.posts = [...drafts.map((d) => ({ ...d, title: d.title || d.slug })), ...asked, ...shelf.onSite.filter((p) => !known.has(p.slug))];
      return { ...shelf };
    },
    async post(slug) {
      if (!SLUG.test(slug)) throw new Error('There is no such post.');
      const mine = await store.get('drafts', slug);
      if (mine) { from.set(slug, mine.from); return { source: mine.source, version: 'draft', note: 'Your draft from this browser.', mine: true }; }
      const pull = waitingFor(slug), ref = pull ? pull.head.ref : MAIN, got = await github('GET', `/contents/${file(slug)}?ref=${encode(ref)}`, null, { missing: true });
      if (!got) throw new Error('There is no such post.');
      const source = words(got.content); from.set(slug, got.sha);
      if (pull) for (const name of check(slug, source, shelf).trouble.map((t) => t.match(/^Picture not found: \/blog\/media\/(.+)$/)?.[1]).filter((n) => n && PICTURE.test(n))) { // pictures that so far are only in the pull request
        const shot = await github('GET', `/contents/blog/media/${name}?ref=${encode(ref)}`, null, { missing: true }), blob = shot && await github('GET', `/git/blobs/${shot.sha}`);
        if (blob) await add(name, new Blob([Uint8Array.from(atob(blob.content.replace(/\s/g, '')), (c) => c.charCodeAt(0))], { type: `image/${name.split('.').pop().replace('jpg', 'jpeg')}` }));
      }
      return { source, version: got.sha, note: pull ? `This is how it stands in pull request ${pull.number}, which is open.` : '' };
    },
    async keep(slug, source, seen) {
      if (!SLUG.test(slug)) throw new Error('The address may hold only small letters, numbers and hyphens.');
      if (seen === 'new' && shelf.posts.some((p) => p.slug === slug)) throw new Error('A post with this address is already there. Pick another address.');
      await store.put('drafts', slug, { source, from: from.get(slug) ?? null });
      return { version: 'draft', trouble: check(slug, source, shelf).trouble };
    },
    async picture(name, data) {
      const [, stem, ext] = name.toLowerCase().match(/^(.*?)(?:-still)?(\.\w+)$/); let free = stem + ext;
      for (let n = 2; Object.hasOwn(shelf.sizes, `/blog/media/${free}`); n++) free = `${stem}-${n}${ext}`;
      await store.put('pictures', free, data); await add(free, data); return { name: free, sizes: shelf.sizes };
    },
    async share(slug, data) { await store.put('pictures', shareName(slug), data); await add(shareName(slug), data); },
    async discard(slug) { await store.drop('drafts', slug); from.delete(slug); },
    async proposal(slug) {
      const draft = await store.get('drafts', slug), pull = waitingFor(slug);
      if (!draft) return { trouble: [], changed: [], into: MAIN, pull: pull && pullAddress(pull) };
      const { trouble, names } = await files(slug, draft.source);
      if (here !== SITE.address) trouble.unshift(`This is a copy of the site for looking at. Posts can only be sent from ${SITE.address.replace('https://', '')}, and your key belongs only there.`);
      return { trouble, changed: names, into: MAIN, pull: pull && pullAddress(pull) };
    },
    async propose(slug) {
      if (!key.get()) throw new Error(NEED_KEY);
      const draft = await store.get('drafts', slug); if (!draft) throw new Error('This post has nothing new to send.');
      const source = live(draft.source), { trouble, fresh, names } = await files(slug, source); if (trouble.length) throw new Error(trouble.join('\n'));
      const title = frontMatter(source).meta.title, where = await branch(slug), main = (await github('GET', `/git/ref/heads/${MAIN}`)).object.sha, parent = where.tip ?? main;
      const post = await github('POST', '/git/blobs', { content: source, encoding: 'utf-8' }), now = await idAt(parent, slug), isNew = !(await idAt(main, slug));
      if (now !== draft.from && now !== post.sha) throw new Error(draft.from ? 'This post changed on GitHub since you opened it here. Copy your words, throw the draft away, and open the post again.' : 'A post with this address is already on GitHub. Pick another address.');
      const tree = [{ path: file(slug), mode: '100644', type: 'blob', sha: post.sha }];
      for (const [name, data] of fresh) tree.push({ path: `blog/media/${name}`, mode: '100644', type: 'blob', sha: (await github('POST', '/git/blobs', { content: await base64(data), encoding: 'base64' })).sha });
      const base = (await github('GET', `/git/commits/${parent}`)).tree.sha, next = await github('POST', '/git/trees', { base_tree: base, tree });
      if (next.sha !== base) {
        const commit = await github('POST', '/git/commits', { message: `${isNew ? 'Add' : 'Change'} the post "${title}"`, tree: next.sha, parents: [parent] });
        if (where.tip) await github('PATCH', `/git/refs/heads/${where.name}`, { sha: commit.sha, force: false });
        else await github('POST', '/git/refs', { ref: `refs/heads/${where.name}`, sha: commit.sha });
        from.set(slug, post.sha); await store.put('drafts', slug, { ...draft, from: post.sha }); // so a second try can go on from here
      } else if (!where.tip) throw new Error('The site already has this version, so there is nothing to send.');
      const pull = where.pull ?? await github('POST', '/pulls', { title: `${isNew ? 'New' : 'Changed'} post: ${title}`, head: where.name, base: MAIN, body: `Sent from the form at ${SITE.address}/blog/?blog=new\n\n${names.map((n) => `- \`${n}\``).join('\n')}\n\nMerging this puts the post at ${SITE.address}/blog/${slug}/` });
      await store.drop('drafts', slug); const others = (await store.all('drafts')).map(([, d]) => d.source).join('\n');
      for (const [name] of fresh) if (!others.includes(name)) await store.drop('pictures', name); // it is on GitHub now, and this tab still shows the pictures
      return { address: pullAddress(pull), number: pull.number, again: !!where.pull };
    },
  };
}
