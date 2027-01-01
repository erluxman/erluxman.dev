// A made-up GitHub for the tests: it keeps branches, commits and pull requests in memory and answers like the real one. It is not part of the built site.
export function pretendGitHub({ repo, key, files }) {
  const enc = new TextEncoder(), ids = new Map(), refs = new Map(), pulls = [], calls = [], API = `https://api.github.com/repos/${repo}`;
  const id = async (kind, data) => { const body = typeof data === 'string' ? enc.encode(data) : data, head = enc.encode(`${kind} ${body.length}\0`), all = new Uint8Array(head.length + body.length); all.set(head); all.set(body, head.length); return [...new Uint8Array(await crypto.subtle.digest('SHA-1', all))].map((b) => b.toString(16).padStart(2, '0')).join(''); };
  const put = async (kind, data, value = data) => { const sha = await id(kind, kind === 'blob' ? data : JSON.stringify(data)); ids.set(sha, { kind, value }); return sha; };
  const text = (b) => { let s = ''; for (const c of b) s += String.fromCharCode(c); return btoa(s); };
  const at = (ref) => refs.get(ref) ?? (ids.get(ref)?.kind === 'commit' ? ref : null), treeOf = (commit) => ids.get(ids.get(commit).value.tree).value;
  const ready = (async () => { const tree = {}; for (const [path, words] of Object.entries(files)) tree[path] = await put('blob', enc.encode(words)); refs.set('main', await put('commit', { tree: await put('tree', tree), parents: [], message: 'start' })); })();
  const shown = (p) => ({ number: p.number, state: p.state, title: p.title, head: { ref: p.head, sha: refs.get(p.head), repo: { full_name: repo } } });
  async function answer(method, path, q, body, signed) {
    let m;
    if (method !== 'GET' && !signed) return [404, { message: 'Not Found' }];
    if (method === 'GET' && (m = path.match(/^\/contents\/(.+)$/))) { const commit = at(q.get('ref') ?? 'main'), sha = commit && treeOf(commit)[m[1]]; return sha ? [200, { sha, content: text(ids.get(sha).value).replace(/.{60}/g, '$&\n') }] : [404, { message: 'Not Found' }]; }
    if (method === 'GET' && (m = path.match(/^\/git\/ref\/heads\/(.+)$/))) return refs.has(m[1]) ? [200, { object: { sha: refs.get(m[1]) } }] : [404, { message: 'Not Found' }];
    if (method === 'GET' && (m = path.match(/^\/git\/commits\/(.+)$/))) return [200, { tree: { sha: ids.get(m[1]).value.tree } }];
    if (method === 'GET' && (m = path.match(/^\/git\/blobs\/(.+)$/))) return [200, { content: text(ids.get(m[1]).value) }];
    if (method === 'GET' && path === '/pulls') return [200, pulls.filter((p) => (q.get('state') === 'all' || p.state === q.get('state')) && (!q.has('head') || `${repo.split('/')[0]}:${p.head}` === q.get('head'))).map(shown)];
    if (method === 'POST' && path === '/git/blobs') return [201, { sha: await put('blob', body.encoding === 'base64' ? Uint8Array.from(atob(body.content), (c) => c.charCodeAt(0)) : enc.encode(body.content)) }];
    if (method === 'POST' && path === '/git/trees') { const tree = { ...ids.get(body.base_tree).value }; for (const e of body.tree) tree[e.path] = e.sha; return [201, { sha: await put('tree', Object.fromEntries(Object.entries(tree).sort(([a], [b]) => (a < b ? -1 : 1)))) }]; }
    if (method === 'POST' && path === '/git/commits') return [201, { sha: await put('commit', body) }];
    if (method === 'POST' && path === '/git/refs') { const name = body.ref.replace('refs/heads/', ''); if (refs.has(name)) return [422, { message: 'Reference already exists' }]; refs.set(name, body.sha); return [201, {}]; }
    if (method === 'PATCH' && (m = path.match(/^\/git\/refs\/heads\/(.+)$/))) { if (body.force || !ids.get(body.sha).value.parents.includes(refs.get(m[1]))) return [422, { message: 'Update is not a fast forward' }]; refs.set(m[1], body.sha); return [200, {}]; }
    if (method === 'POST' && path === '/pulls') { if (hub.broken) return [403, { message: 'Resource not accessible by personal access token' }]; const p = { ...body, number: pulls.length + 9, state: 'open' }; pulls.push(p); return [201, shown(p)]; }
    return [404, { message: 'Not Found' }];
  }
  const hub = {
    refs, pulls, calls, broken: false,
    read: (ref, path) => { const sha = treeOf(at(ref))[path]; return sha ? ids.get(sha).value : null; }, list: (ref) => Object.keys(treeOf(at(ref))),
    merge: (number) => { const p = pulls.find((x) => x.number === number); p.state = 'closed'; refs.set('main', refs.get(p.head)); refs.delete(p.head); },
    async write(ref, path, words) { const tree = { ...treeOf(at(ref)), [path]: await put('blob', enc.encode(words)) }; refs.set(ref, await put('commit', { tree: await put('tree', tree), parents: [refs.get(ref)], message: 'by hand' })); },
    async fetch(address, { method = 'GET', headers = {}, body } = {}) {
      await ready; const url = new URL(address); if (!address.startsWith(API)) throw new Error(`Not GitHub: ${address}`);
      calls.push([method, url.pathname, headers.authorization]);
      if (headers.authorization && headers.authorization !== `Bearer ${key}`) return Response.json({ message: 'Bad credentials' }, { status: 401 });
      const [status, data] = await answer(method, decodeURIComponent(url.pathname.slice(`/repos/${repo}`.length)), url.searchParams, body && JSON.parse(body), !!headers.authorization);
      return Response.json(data, { status });
    },
  };
  return hub;
}
