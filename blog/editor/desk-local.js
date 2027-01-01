// The form on your own computer. It asks the small server there, which keeps the files and uses the git sign-in the computer already has.
async function ask(method, act, query = {}, body) {
  const answer = await fetch(`/api/${act}?${new URLSearchParams(query)}`, { method, headers: { 'x-desk': 'yes' }, body }).catch(() => { throw new Error('The editor isn’t running any more. Start it again in the terminal.'); });
  const data = await answer.json();
  if (!answer.ok) throw new Error(data.error);
  return data;
}
export const connect = () => ({
  place: 'computer', saved: 'Saved on this computer.', draft: 'A draft. Only you can see it.',
  show: (html) => html,
  shelf: () => ask('GET', 'shelf'),
  post: (slug) => ask('GET', 'post', { slug }),
  keep: (slug, source, seen) => ask('PUT', 'post', { slug, seen }, source),
  picture: (name, data) => ask('PUT', 'picture', { name }, data),
  share: (slug, data) => ask('PUT', 'share', { slug }, data),
  plan: (slug) => ask('GET', 'plan', { slug }),
  publish: (slug, waiting) => ask('POST', 'publish', { slug, waiting }),
  proposal: (slug) => ask('GET', 'proposal', { slug }),
  propose: (slug) => ask('POST', 'propose', { slug }),
  latest: () => ask('POST', 'latest'),
});
