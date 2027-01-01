// Temporary: lets the editor's dialog be looked at in a preview. Removed before merging.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { covers, library, pictures } from './library.mjs';
import { DRAWINGS, art } from './art/drawings.js';
const out = new URL('../dist/blog/', import.meta.url), to = (p) => new URL(p, out);
for (const f of ['pages.js', 'engine/rubber-md.js', 'editor', 'art']) cpSync(new URL(f, import.meta.url), to(f), { recursive: true });
const posts = library(); mkdirSync(to('try/'), { recursive: true });
writeFileSync(to('try/data.json'), JSON.stringify({ shelf: { posts: posts.map(({ source, ...p }) => p), covers: covers(), sizes: pictures() }, sources: Object.fromEntries(posts.map((p) => [p.slug, p.source])) }));
const shim = `<script>const real=fetch.bind(window),data=real('/blog/try/data.json').then(r=>r.json());window.saved=[];window.fetch=async(u,o)=>{if(!String(u).startsWith('/api/'))return real(u,o);const d=await data,q=new URLSearchParams(String(u).split('?')[1]),act=String(u).slice(5).split('?')[0],say=x=>new Response(JSON.stringify(x));if(act==='shelf')return say(d.shelf);if(act==='post'&&o.method==='GET')return say({source:d.sources[q.get('slug')],version:'1'});if(act==='share'){const i=document.createElement('img');i.id='shot';i.src=URL.createObjectURL(o.body);i.alt='Share picture';i.style.cssText='position:fixed;left:0;bottom:0;width:600px;z-index:99';document.body.append(i);return say({})}return say({version:'2',trouble:[]})}</script>`;
writeFileSync(to('try/index.html'), readFileSync(new URL('editor/index.html', import.meta.url), 'utf8').replace('<script type="module"', `${shim}<script type="module"`));
const names = Object.keys(DRAWINGS), grid = (list, n) => `<div style="display:grid;grid-template-columns:repeat(${n},1fr);gap:26px 34px;padding:26px 40px">${list.map((k) => `<div><div>${art({ cover: k })}</div><p style="text-align:center;font-weight:600;font-size:22px">${DRAWINGS[k].name}</p></div>`).join('')}</div>`;
const sheet = (list, n) => `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Drawings</title><link rel="stylesheet" href="/blog/engine/rubber-md.css"><link rel="stylesheet" href="/blog/blog.css"><link rel="stylesheet" href="/blog/art/art.css"><style>.art{margin:0}.art>*{animation:none}</style><body>${grid(list, n)}`;
writeFileSync(to('try/ten.html'), sheet(names.slice(7), 5)); writeFileSync(to('try/seven.html'), sheet(names.slice(0, 7), 4));
