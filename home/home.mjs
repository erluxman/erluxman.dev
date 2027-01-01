// The home page. What it says stands here at the top, and the page is put together below.
// A line left empty ('') is left off the page, so nothing unfinished ever shows.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { escape, icon } from '../blog/engine/rubber-md.js';
import { ICONS } from '../blog/art/icons.js';
import { SITE } from '../blog/pages.js';

const UPWORK = SITE.hire, GITHUB = 'https://github.com/erluxman', STORE = `${GITHUB}/luxstore/tree/main/products`, PLAY = 'https://play.google.com/store/apps/details?id=';

/* How people reach you. Written backwards here, and as character codes on the page, so that simple address collectors
   don't find them in either place. People and screen readers get normal links. Leave one empty ('') to take it off. */
const back = (text) => [...text].reverse().join('');
const EMAIL = back('moc.liamg@namxulre'), PHONE = back('3191500489779+');

const NUMBERS = [['8+', 'years building mobile apps'], ['11,600+', 'hours worked on Upwork'], ['100%', 'Job Success Score, Top Rated Plus'], ['2,925', 'GitHub stars for my Flutter tips']];

/* drawing: a picture in img/ with its words in drawings.json. mine: what you built in it, in one sentence.
   screen: a real screen of the app in img/, with what it shows and where it comes from. */
const CLIENTS = [
  { drawing: 'yellowq', name: 'yellowQ', what: 'Field crews open their work orders, take photos and collect signatures, even where there is no signal.', more: 'I lead its mobile work, in Flutter for Android and iPhone.', mine: '', links: [[`${PLAY}nl.yellowq`, 'Google Play'], ['https://apps.apple.com/us/app/yellowq-fsm/id1573949443', 'App Store']],
    screen: { file: 'yellowq-screen.webp', width: 480, height: 1047, alt: 'A work order in the yellowQ app: the job is done, with its time and place, and buttons for photos, hours, tools and a signature.', from: 'From Google Play' } },
  { drawing: 'toyanath-patro', name: 'Toyanath Patro', what: 'A Nepali calendar that works offline and turns Nepali dates into AD.', more: 'More than 100,000 downloads on Google Play. From my years at Gurkha Technology.', mine: '', links: [[`${PLAY}com.toyanathpatro.gurkha`, 'Google Play']] },
  { drawing: 'goalnepal', name: 'GoalNepal', what: 'The app of Nepal’s football site: news, matches and expert views.', more: '', mine: '', links: [['https://goalnepal.com/', 'The site']] },
  { drawing: 'kazeel', name: 'Kazeel', what: 'People finish small tasks, like surveys, and earn rewards they can turn into cash.', more: '', mine: '', links: [['https://app.kazeel.com/a/', 'Open Kazeel']] },
];
const OWN = [
  { drawing: 'focus-pilot', name: 'Focus Pilot', what: 'Put the phone face down and your focus time flies a real route. Pick it up and you hit turbulence.', more: 'Flutter, with Cloudflare behind it.', links: [[`${STORE}/focus-pilot`, 'See more screens']],
    screen: { file: 'focus-pilot-screen.webp', width: 480, height: 1039, alt: 'Focus Pilot in flight: a plane from behind, 65 km from Nepalgunj, with 3 hours 34 minutes left on the way from Kathmandu to Dubai.', from: 'From Lux Store' } },
  { drawing: 'life-os', name: 'Life OS', what: 'Habits, focus, calendar and a journal in one calm app. What you write is encrypted on the phone.', more: 'Flutter over a Rust core, with Kotlin for the Android widgets.', links: [[`${STORE}/productive`, 'See more screens']],
    screen: { file: 'life-os-screen.webp', width: 390, height: 844, alt: 'The Today screen of Life OS: three of nine things done, what is up next, and the morning routine.', from: 'From Lux Store' } },
  { drawing: 'dumblauncher', name: 'DumbLauncher', what: 'A plain Android home screen that asks you to breathe before you open an app.', more: 'Native Kotlin and Jetpack Compose, with 425 tests you can read.', links: [[`${GITHUB}/dumblauncher`, 'Read the code']] },
  { drawing: 'career-growth', name: 'Career Growth', what: 'Shows how far you are from the role you want, and what to do about it today.', more: 'Flutter and Rust. An AI agent can suggest, but never send.', links: [[`${STORE}/career-growth`, 'See the screens']] },
];
const AI = [
  { drawing: 'aira', name: 'Aira', what: 'Splits a job into small stages. An AI tool does each one, and you check it before the next begins.', more: 'Runs on your own computer and keeps its history in git. Open source.', links: [[`${GITHUB}/bridza`, 'Read the code']] },
  { drawing: 'skill-router', name: 'Skill Router Desktop', what: 'Replays what an AI coding agent did, like a film, so you see which instructions helped.', more: 'Pure Rust, and it reads 10 different AI coding tools.', links: [[`${STORE}/skill-router`, 'See how it works']] },
];
const TIPS = { drawing: 'awesome-flutter-tips', name: 'Awesome Flutter Tips', what: 'A hundred short Flutter tips, one a day for a hundred days. Developers have starred it 2,925 times.', more: 'Free on GitHub since 2020, and forked 248 times.', links: [[`${GITHUB}/awesomefluttertips`, 'Read the tips']] };
const MORE = [
  { drawing: 'learn', name: 'Learn for macOS', what: 'Type what you see on the screen, and it gets clicked.', links: [[`${GITHUB}/learn`, 'Get it free']] },
  { drawing: 'system-visualizer', name: 'System Visualizer', what: 'Draws a map of every screen and action in an app’s code.', links: [[`${STORE}/system-visualizer`, 'Download it']] },
  { drawing: 'gitgraph', name: 'gitGraph', what: 'Shows what else a code change could break.', links: [[`${GITHUB}/gitgraph`, 'Read the code']] },
  { drawing: 'evo-4', name: 'evo-4-omarchy', what: 'Makes one sound card work properly on Linux.', links: [[`${GITHUB}/evo-4-omarchy`, 'Read the code']] },
];

/* Word for word from Upwork. by: the client's name, and photo: a square picture in img/, once they have said yes to both. */
const REVIEWS = [
  { lead: '…jokes don’t make code, luckily his code ain’t a joke.', words: 'He is a great freelancer to work with, his Flutter skills are amazing. […] On our app which he spend around 1000 hours working on, he worked in a team he personally created […] You can trust this guy with your project.', job: 'Flutter app, 2020 to 2021, 1,089 hours', by: '', photo: '' },
  { words: 'Laxman is an amazing person to work with. Other than being highly skilled in what he does, he is also very quick to communicate and build trust. I am really happy with his work and would like to work with him on future projects as well.', job: 'Live trivia app for Android, 2018', by: '', photo: '' },
  { words: 'He has great communication skills and is always available-- two traits that determines the success of any project. You will not go wrong with Laxman!', job: 'Step counter app, 2017', by: '', photo: '' },
  { words: 'Laxman is a nice man. Putting effort into work. He won’t let you down.', job: 'Flutter app, 2020 to 2022, 1,193 hours', by: '', photo: '' },
  { words: 'He will make your project work whatever it takes.', job: 'Flutter app, 2020', by: '', photo: '' },
];

/* ---------- the pages ---------- */
const DRAWN = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'drawings.json'), 'utf8')), e = escape;
const codes = (text) => [...text].map((c) => `&#${c.codePointAt(0)};`).join(''), MAIL = codes(`mailto:${EMAIL}`), CALL = codes(`tel:${PHONE}`);
const line = (name) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name][0]}</svg>`;
const star = `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="#f45d28" stroke="#8a2a00" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS.star[0]}</svg>`;
const go = ([href, words]) => `<a class="go" href="${e(href)}">${e(words)}${icon('arrow-up-right')}</a>`;
const art = (name) => `<div class="art" role="img" aria-label="${e(DRAWN[name].alt)}"><img src="/home/img/${name}.webp" srcset="/home/img/${name}-s.webp 640w, /home/img/${name}.webp 1200w" sizes="(max-width:720px) 94vw, 600px" alt="" width="1200" height="900" decoding="async" loading="lazy">${DRAWN[name].words}</div>`;
const screen = ({ file, width, height, alt, from }) => `<figure class="screen"><div class="R dark phone"><img src="/home/img/${file}" alt="${e(alt)}" width="${width}" height="${height}" decoding="async" loading="lazy"></div><figcaption>${e(from)}</figcaption></figure>`;
const about = (p) => `<h3>${e(p.name)}</h3><p class="what">${e(p.what)}</p>${[p.more, p.mine].filter(Boolean).map((t) => `<p class="how">${e(t)}</p>`).join('')}<p class="links">${p.links.map(go).join('')}</p>`;
/* wide: the drawing, a real screen and the words side by side. tall: the drawing on top, the screen and the words under it. */
const wide = (p, n) => `<article class="wide${p.screen ? ' three' : ''}${n % 2 ? ' flip' : ''}">${art(p.drawing)}${p.screen ? screen(p.screen) : ''}<div class="tx">${about(p)}</div></article>`;
const tall = (p) => `<article class="tall">${art(p.drawing)}${p.screen ? `<div class="beside">${screen(p.screen)}<div class="tx">${about(p)}</div></div>` : about(p)}</article>`;
/* slim: a small drawing beside the words */
const slim = (p) => `<article class="slim">${art(p.drawing)}<div class="tx">${about(p)}</div></article>`;
const who = (r) => `<figcaption class="who">${r.photo ? `<img class="headshot" src="/home/img/${e(r.photo)}" alt="" width="152" height="152" loading="lazy">` : ''}<div>${r.by ? `<p class="by">${e(r.by)}</p>` : ''}<p class="job">${e(r.job)}</p><span class="stars">${star.repeat(5)}<b>5.0</b></span></div></figcaption>`;
const review = (r) => `<figure class="R white rev"><blockquote>“${e(r.words)}”</blockquote>${who(r)}</figure>`;
const ALL = [...CLIENTS, ...OWN, ...AI, TIPS, ...MORE];

const contact = `<div class="wrap"><section id="contact" class="R dark end"><div><h2>Have an app to build?</h2><p>I’m open to senior and lead remote roles, and to short projects. Email reaches me first.</p>${EMAIL ? `<p class="reach"><a class="R orange btn mail" href="${MAIL}">${line('mail')}${codes(EMAIL)}</a></p>` : ''}<p class="ways">${PHONE ? `<a href="${CALL}">Call ${codes(PHONE.replace('+977', '+977 '))}</a>` : ''}<a href="${UPWORK}">Hire on Upwork</a></p></div>
<div class="R white card"><img src="/blog/assets/me.webp" alt="" width="360" height="360" loading="lazy"><p class="by">${SITE.name}</p><p>Nine to five in Kathmandu covers the morning in Europe, and I’m used to working with US teams.</p><p id="ktmbox" hidden>It’s <b id="ktm"></b> here now.</p></div></section></div>`;

const frame = (body, { title, text, path, image = '' }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${text}">
<link rel="canonical" href="${SITE.address}${path}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${text}"><meta property="og:type" content="website"><meta property="og:url" content="${SITE.address}${path}"><meta property="og:image" content="${SITE.address}${SITE.share}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:creator" content="@erluxman">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="preload" href="/blog/assets/poppins-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/blog/assets/poppins-latin-500-normal.woff2" as="font" type="font/woff2" crossorigin>${image}
<link rel="stylesheet" href="/home/home.css"><link rel="stylesheet" href="/blog/engine/rubber-md.css"><link rel="stylesheet" href="/blog/motion.css">
<link rel="modulepreload" href="/blog/motion.js"><noscript><style>.plane{opacity:1!important}</style></noscript>
</head>
<body>
<a class="skip" href="#main">Skip to the work</a>
<header class="wrap"><a class="me" href="/" aria-label="${SITE.name}, home"><span class="R white lb"><img src="/blog/assets/me-small.webp" alt="" width="132" height="132"></span><b>${SITE.name}</b></a><nav aria-label="Main"><a href="/#main">Work</a><a href="/#reviews">Reviews</a><a href="/#ai">AI</a><a href="/work/">All projects</a><a href="/blog/">Blog</a></nav><a class="R white btn hire" href="#contact">Contact</a></header>
${body}
<footer class="wrap foot"><a href="${UPWORK}">Upwork</a><a href="${GITHUB}">GitHub</a><a href="${GITHUB}/luxstore">Lux Store</a><a href="/work/">All projects</a><a href="/blog/">Blog</a><a href="https://x.com/erluxman">X</a><span>${SITE.name}, erluxman</span></footer>
<script type="module" src="/home/home.js"></script>
</body>
</html>
`;
const HERO = '(max-width:720px) 92vw, 500px';

/* "posts" are the published ones, newest first */
export const home = (posts) => frame(`<main>
<div class="wrap hero"><div><h1><span>Mobile apps,</span> <span>from first screen</span> <span>to store.</span></h1><p class="lead">I’m Laxman, a mobile engineer in Kathmandu, working in Flutter and native Android. I lead the mobile work at yellowQ, and I build with AI agents where they help.</p><div class="row">${EMAIL ? `<a class="R dark btn" href="${MAIL}">${line('mail')}Email me</a>` : ''}<a class="R white btn" href="${UPWORK}">Hire on Upwork${icon('arrow-up-right')}</a></div></div>
<div class="pic" role="img" aria-label="A plane takes off out of a phone screen, with an AI tile and a code tile beside it."><img src="/home/img/hero-phone.webp" srcset="/home/img/hero-phone-s.webp 640w, /home/img/hero-phone.webp 1200w" sizes="${HERO}" alt="" width="1200" height="1085" fetchpriority="high"><img class="plane" style="opacity:0" src="/home/img/hero-plane.webp" srcset="/home/img/hero-plane-s.webp 640w, /home/img/hero-plane.webp 1200w" sizes="${HERO}" alt="" width="1200" height="1085"></div></div>
<div class="wrap"><div class="R white nums">${NUMBERS.map(([n, t]) => `<div><b data-count>${n}</b><span>${t}</span></div>`).join('')}</div></div>
<section id="main" class="wrap"><h2>Apps I’ve worked on for clients</h2><p class="sub">I’ve led mobile teams at yellowQ and Greenplay, and built apps at Gurkha Technology.</p>
${CLIENTS.slice(0, 2).map(wide).join('\n')}
<div class="two small">${CLIENTS.slice(2).map(slim).join('')}</div></section>
<section id="own" class="wrap"><h2>And apps of my own</h2><p class="sub">Both built in Flutter.</p>
<div class="two">${OWN.slice(0, 2).map(tall).join('')}</div></section>
<section id="reviews" class="wrap"><h2>What clients say</h2><p class="sub">In their own words, on Upwork.</p>
<figure class="R purple star"><blockquote><p class="hl">“${e(REVIEWS[0].lead)}</p><p class="more">${e(REVIEWS[0].words)}”</p></blockquote>${who(REVIEWS[0])}</figure>
<div class="revs">${REVIEWS.slice(1, 3).map(review).join('')}</div><p class="all">${go([UPWORK, 'Read them all on Upwork'])}</p></section>
<section id="ai" class="wrap"><h2>AI that people stay in charge of</h2><p class="sub">The AI does the work, and a person keeps the last word.</p>
<div class="two">${AI.map(tall).join('')}</div></section>
<section id="more" class="wrap"><h2>More of my work</h2>
<div class="four">${[TIPS, OWN[2], OWN[3], MORE[0]].map((p) => tall({ ...p, more: '' })).join('')}</div><p class="all links"><a class="go" href="/work/">All ${ALL.length} projects${icon('arrow-right')}</a>${posts.length ? `<a class="go" href="/blog/">${posts.length === 1 ? 'The blog' : `The blog, ${posts.length} posts`}${icon('arrow-right')}</a>` : ''}</p></section>
${contact}
</main>`, { title: 'Laxman Bhattarai | Mobile engineer, Flutter and Android', text: 'Laxman Bhattarai builds mobile apps in Flutter and native Android, from the first screen to the store, with AI agents where they help.', path: '/', image: `<link rel="preload" as="image" href="/home/img/hero-phone.webp" imagesrcset="/home/img/hero-phone-s.webp 640w, /home/img/hero-phone.webp 1200w" imagesizes="${HERO}" fetchpriority="high">` });

/* every project on one page, at /work/ */
export const work = () => frame(`<main id="main"><div class="wrap top"><h1>All ${ALL.length} projects</h1><p class="sub">Client apps, apps of my own, AI tools, and a few things that just needed building.</p>
<div class="two">${ALL.map(tall).join('')}</div></div>
${contact}</main>`, { title: 'All projects | Laxman Bhattarai', text: `Client apps, apps of his own, AI tools and more: the ${ALL.length} projects of Laxman Bhattarai, mobile engineer.`, path: '/work/' });
