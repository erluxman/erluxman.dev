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
   screen: a real screen of the app in img/, with what it shows, where it comes from and the color behind it. */
const CLIENTS = [
  { drawing: 'yellowq', name: 'yellowQ', what: 'Field crews open their work orders, take photos and collect signatures, even where there is no signal.', more: 'I lead its mobile work, in Flutter for Android and iPhone. Its last update went out in November 2026.', mine: '', links: [[`${PLAY}nl.yellowq`, 'Google Play'], ['https://apps.apple.com/us/app/yellowq-fsm/id1573949443', 'App Store']],
    screen: { file: 'yellowq-screen.webp', width: 480, height: 1047, alt: 'A work order in the yellowQ app: the job is done, with its time and place, and buttons for photos, hours, tools and a signature.', from: 'A real screen, from Google Play', color: '#fed000' } },
  { drawing: 'toyanath-patro', name: 'Toyanath Patro', what: 'A Nepali calendar that works offline and turns Nepali dates into international ones (AD).', more: 'More than 100,000 downloads on Google Play.', mine: '', links: [[`${PLAY}com.toyanathpatro.gurkha`, 'Google Play']] },
  { drawing: 'goalnepal', name: 'GoalNepal', what: 'The app of Nepal’s football site: news, matches and expert views.', more: 'In my portfolio since 2017.', mine: '', links: [['https://goalnepal.com/', 'goalnepal.com']] },
  { drawing: 'kazeel', name: 'Kazeel', what: 'People finish small tasks, like surveys, and earn rewards they can turn into cash.', more: 'They choose which of their data they share.', mine: '', links: [['https://app.kazeel.com/a/', 'Open Kazeel']] },
];
const OWN = [
  { drawing: 'focus-pilot', name: 'Focus Pilot', what: 'Put the phone face down and your focus time flies a real route. Pick it up and you hit turbulence.', more: 'Built in Flutter, with its own server behind it.', links: [[`${STORE}/focus-pilot`, 'See more screens']],
    screen: { file: 'focus-pilot-screen.webp', width: 480, height: 1039, alt: 'Focus Pilot in flight: a plane from behind, 65 km from Nepalgunj, with 3 hours 34 minutes left on the way from Kathmandu to Dubai.', from: 'A real screen of the app', color: '#12a0ff' } },
  { drawing: 'life-os', name: 'Life OS', what: 'Habits, focus, calendar and a journal in one calm app. What you write is encrypted on the phone.', more: 'Built in Flutter and Rust, with Android widgets in Kotlin.', links: [[`${STORE}/productive`, 'See more screens']],
    screen: { file: 'life-os-screen.webp', width: 390, height: 844, alt: 'The Today screen of Life OS: three of nine things done, what is up next, and the morning routine.', from: 'A screen from its design', color: '#f45d28' } },
  { drawing: 'dumblauncher', name: 'DumbLauncher', what: 'A plain Android home screen that asks you to breathe before you open an app.', more: 'Native Kotlin and Jetpack Compose, with 425 tests you can read.', links: [[`${GITHUB}/dumblauncher`, 'Read the code']] },
  { drawing: 'career-growth', name: 'Career Growth', what: 'Shows how far you are from the role you want, and what to do about it today.', more: 'Flutter and Rust. An AI agent can suggest, but never send.', links: [[`${STORE}/career-growth`, 'See the screens']] },
];
const AI = [
  { drawing: 'aira', name: 'Aira', what: 'Splits a job into small stages. An AI tool does each one, and you check it before the next begins.', more: 'Open source. Runs on your own computer, with its history in git.', links: [[`${GITHUB}/bridza`, 'Read the code']] },
  { drawing: 'skill-router', name: 'Skill Router Desktop', what: 'Replays what an AI coding agent did, like a film, so you see which instructions helped.', more: 'Works with 10 different AI coding tools. Written in Rust.', links: [[`${STORE}/skill-router`, 'See how it works']] },
];
const TIPS = { drawing: 'awesome-flutter-tips', name: 'Awesome Flutter Tips', what: 'A hundred short Flutter tips, one a day for a hundred days. Developers have starred it 2,925 times.', more: 'Free on GitHub since 2020, and forked 248 times.', links: [[`${GITHUB}/awesomefluttertips`, 'Read the tips']] };
const MORE = [
  { drawing: 'learn', name: 'Learn for macOS', what: 'Type what you see on the screen, and it gets clicked.', links: [[`${GITHUB}/learn`, 'Get it free']] },
  { drawing: 'system-visualizer', name: 'System Visualizer', what: 'Draws a map of every screen and action in an app’s code.', links: [[`${STORE}/system-visualizer`, 'Download it']] },
  { drawing: 'gitgraph', name: 'gitGraph', what: 'Shows what else a code change could break.', links: [[`${GITHUB}/gitgraph`, 'Read the code']] },
  { drawing: 'evo-4', name: 'evo-4-omarchy', what: 'Makes one sound card work properly on Linux.', links: [[`${GITHUB}/evo-4-omarchy`, 'Read the code']] },
];

/* years, where, and what. The hours stand on the Upwork profile. */
const HISTORY = [
  ['Now', 'yellowQ', 'I lead the mobile work on its app.'],
  ['2020 to 2022', 'Flutter app, through Upwork', '1,193 hours with one client.'],
  ['2020 to 2021', 'Flutter app, through Upwork', '1,089 hours, with a team I put together.'],
  ['2018 to 2020', 'Full-time Android work, through Upwork', '1,206 hours with one client.'],
  ['From 2015', 'Gurkha Technology', 'Mobile apps, among them Toyanath Patro.'],
];

/* Word for word from Upwork. by: the client's name, and photo: a square picture in img/, once they have said yes to both. */
const REVIEWS = [
  { lead: 'You can trust this guy with your project.', words: 'He is a great freelancer to work with, his Flutter skills are amazing. Besides coding this guy has some great skills in helping thinking what the best approach will be for implementing certain functions into your app. […] He worked in a team he personally created and he also made those guys love our project.', job: 'Flutter app, 2020 to 2021, 1,089 hours', by: '', photo: '' },
  { words: 'Other than being highly skilled in what he does, he is also very quick to communicate and build trust.', job: 'Live trivia app for Android, 2018', by: '', photo: '' },
  { words: 'Laxman is a nice man. Putting effort into work. He won’t let you down.', job: 'Flutter app, 2020 to 2022, 1,193 hours', by: '', photo: '' },
  { words: 'He will make your project work whatever it takes.', job: 'Flutter app, 2020, 210 hours', by: '', photo: '' },
];

/* ---------- the pages ---------- */
const DRAWN = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'drawings.json'), 'utf8')), e = escape;
const codes = (text) => [...text].map((c) => `&#${c.codePointAt(0)};`).join(''), MAIL = codes(`mailto:${EMAIL}`), CALL = codes(`tel:${PHONE}`);
const line = (name) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name][0]}</svg>`;
const star = `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="#f45d28" stroke="#8a2a00" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS.star[0]}</svg>`;
const go = ([href, words]) => `<a class="go" href="${e(href)}">${e(words)}${icon('arrow-up-right')}</a>`;
const art = (name, size) => `<div class="art" role="img" aria-label="${e(DRAWN[name].alt)}"><img src="/home/img/${name}.webp" srcset="/home/img/${name}-s.webp 640w, /home/img/${name}.webp 1200w" sizes="(max-width:720px) 88vw, ${size}px" alt="" width="1200" height="900" decoding="async" loading="lazy">${DRAWN[name].words}</div>`;
const screen = ({ file, width, height, alt, from, color }) => `<figure class="screen"><div class="shot" style="background:${color}"><div class="R dark phone"><img src="/home/img/${file}" alt="${e(alt)}" width="${width}" height="${height}" decoding="async" loading="lazy"></div></div><figcaption>${e(from)}</figcaption></figure>`;
const about = (p) => `<div class="tx"><h3>${e(p.name)}</h3><p class="what">${e(p.what)}</p>${[p.more, p.mine].filter(Boolean).map((t) => `<p class="how">${e(t)}</p>`).join('')}<p class="links">${p.links.map(go).join('')}</p></div>`;
/* unit: a card across the page with a real screen, the words and the drawing. card: the words over the drawing, in a card. tall: the same without the card */
const unit = (p) => `<article class="R white unit">${about(p)}${screen(p.screen)}${art(p.drawing, 400)}</article>`;
const card = (p) => `<article class="R white one">${about(p)}${art(p.drawing, 340)}</article>`;
const tall = (p) => `<article class="tall">${about(p)}${art(p.drawing, 600)}</article>`;
const who = (r) => `<figcaption class="who">${r.photo ? `<img class="headshot" src="/home/img/${e(r.photo)}" alt="" width="152" height="152" loading="lazy">` : ''}<div>${r.by ? `<p class="by">${e(r.by)}</p>` : ''}<p class="job">${e(r.job).replace(/(\d) hours/, '$1&nbsp;hours')}</p><span class="stars">${star.repeat(5)}<b>5.0</b></span></div></figcaption>`;
const review = (r) => `<figure class="R white rev"><blockquote>“${e(r.words)}”</blockquote>${who(r)}</figure>`;
const ALL = [...CLIENTS, ...OWN, ...AI, TIPS, ...MORE];

const contact = `<div class="wrap"><section id="contact" class="R dark end"><div><h2>Need a mobile engineer?</h2><p>I build your app, or take over one that’s already out and keep it updated. Long term, as your contractor, or as a senior or lead engineer on your team, remote.</p><p>Write me a few lines about what you have and what you need.</p>${EMAIL ? `<p class="reach"><a class="R orange btn mail" href="${MAIL}">${line('mail')}${codes(EMAIL)}</a></p>` : ''}<p class="ways">${PHONE ? `<a class="R white btn" href="${CALL}">Call ${codes(PHONE.replace('+977', '+977 '))}</a>` : ''}<a class="R white btn" href="${UPWORK}">Hire on Upwork${icon('arrow-up-right')}</a></p></div>
<div class="R white face"><img src="/blog/assets/me.webp" alt="" width="360" height="360" loading="lazy"><div><p class="by">${SITE.name}</p><p>In Kathmandu, Nepal. My working day covers the morning in Europe, and I’m used to working with US teams.</p><p id="ktmbox" hidden>It’s <b id="ktm"></b> here now.</p></div></div></section></div>`;

const NAV = `<a href="/#main">Work</a><a href="/#reviews">Reviews</a><a href="/#ai">AI and code</a><a href="/work/">All projects</a><a href="/blog/">Blog</a>`;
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
<link rel="stylesheet" href="/home/home.css"><link rel="stylesheet" href="/blog/feel.css"><link rel="stylesheet" href="/blog/engine/rubber-md.css"><link rel="stylesheet" href="/blog/motion.css">
<link rel="modulepreload" href="/blog/motion.js"><noscript><style>.plane{opacity:1!important}</style></noscript>
</head>
<body>
<a class="skip" href="#main">Skip to the work</a>
<header class="wrap"><a class="me" href="/" aria-label="${SITE.name}, home"><span class="R white lb"><img src="/blog/assets/me-small.webp" alt="" width="132" height="132"></span><b>${SITE.name}</b></a><nav aria-label="Main">${NAV}</nav><details class="menu"><summary>Menu</summary><nav class="R white" aria-label="Menu">${NAV}</nav></details><a class="R white btn hire" href="#contact">Contact</a></header>
${body}
<footer class="wrap foot"><a href="${UPWORK}">Upwork</a><a href="${GITHUB}">GitHub</a><a href="${GITHUB}/luxstore">My apps on GitHub</a><a href="/work/">All projects</a><a href="/blog/">Blog</a><a href="https://x.com/erluxman">X</a><span>${SITE.name}</span></footer>
<script type="module" src="/home/home.js"></script>
</body>
</html>
`;
const HERO = '(max-width:720px) 270px, 500px';

/* "posts" are the published ones, newest first */
export const home = (posts) => frame(`<main>
<div class="wrap hero"><div><h1><span>Mobile apps,</span> <span>from first screen</span> <span>to store.</span></h1><p class="lead">I’m Laxman, a mobile engineer in Kathmandu. I build iPhone and Android apps in Flutter, native Android in Kotlin, and I keep working on them after launch.</p><div class="row">${EMAIL ? `<a class="R dark btn" href="${MAIL}">${line('mail')}Email me</a>` : ''}<a class="R white btn" href="${UPWORK}">Hire on Upwork${icon('arrow-up-right')}</a></div><p class="open">Open to long-term work: as your contractor, or as a senior or lead engineer on your team.</p></div>
<div class="pic" role="img" aria-label="A plane takes off out of a phone screen, with an AI tile and a code tile beside it."><img src="/home/img/hero-phone.webp" srcset="/home/img/hero-phone-s.webp 640w, /home/img/hero-phone.webp 1200w" sizes="${HERO}" alt="" width="1200" height="1085" fetchpriority="high"><img class="plane" style="opacity:0" src="/home/img/hero-plane.webp" srcset="/home/img/hero-plane-s.webp 640w, /home/img/hero-plane.webp 1200w" sizes="${HERO}" alt="" width="1200" height="1085"></div></div>
<div class="wrap"><div class="R white nums">${NUMBERS.map(([n, t]) => `<div><b data-count>${n}</b><span>${t}</span></div>`).join('')}</div></div>
<section id="main" class="wrap"><h2>Apps I’ve worked on for clients</h2><p class="sub">From work orders for field crews in the Netherlands to a Nepali calendar.</p>
${unit(CLIENTS[0])}
<div class="three">${CLIENTS.slice(1).map(card).join('')}</div></section>
<section id="history" class="wrap"><h2>Work history</h2><dl class="R white past">${HISTORY.map(([when, where, what]) => `<div><dt>${when}</dt><dd><b>${e(where)}</b><span>${e(what)}</span></dd></div>`).join('')}</dl></section>
<section id="reviews" class="wrap"><h2>What clients say</h2><p class="sub">In their own words, on Upwork.</p>
<figure class="R white star"><blockquote><p class="hl">“${e(REVIEWS[0].lead)}”</p><p class="more">“${e(REVIEWS[0].words)}”</p></blockquote>${who(REVIEWS[0])}</figure>
<div class="revs">${REVIEWS.slice(1, 4).map(review).join('')}</div><p class="all">${go([UPWORK, 'Read them all on Upwork'])}</p></section>
<section id="own" class="wrap"><h2>Apps of my own</h2><p class="sub">My own ideas, from the first drawing to the code.</p>
${OWN.slice(0, 2).map(unit).join('\n')}</section>
<section id="ai" class="wrap"><h2>AI tools and open code</h2><p class="sub">I build with AI agents, and I check each step myself. Aira and DumbLauncher are open, so you can read the code.</p>
<div class="three">${[AI[0], AI[1], OWN[2]].map(card).join('')}</div><p class="all links on"><a class="go" href="/work/">All ${ALL.length} projects${icon('arrow-right')}</a><a class="go" href="${TIPS.links[0][0]}">100 Flutter tips, 2,925 stars${icon('arrow-up-right')}</a>${posts.length ? `<a class="go" href="/blog/">${posts.length === 1 ? 'The blog' : `The blog, ${posts.length} posts`}${icon('arrow-right')}</a>` : ''}</p></section>
${contact}
</main>`, { title: 'Laxman Bhattarai | Mobile engineer, Flutter and Android', text: 'Laxman Bhattarai builds mobile apps in Flutter and native Android, from the first screen to the store, with AI agents where they help.', path: '/', image: `<link rel="preload" as="image" href="/home/img/hero-phone.webp" imagesrcset="/home/img/hero-phone-s.webp 640w, /home/img/hero-phone.webp 1200w" imagesizes="${HERO}" fetchpriority="high">` });

/* every project on one page, at /work/ */
export const work = () => frame(`<main id="main"><div class="wrap top"><h1>All ${ALL.length} projects</h1><p class="sub">Client apps, apps of my own, AI tools, and a few things that just needed building.</p>
${ALL.filter((p) => p.screen).map(unit).join('\n')}
<div class="two">${ALL.filter((p) => !p.screen).map(tall).join('')}</div></div>
${contact}</main>`, { title: 'All projects | Laxman Bhattarai', text: `Client apps, apps of his own, AI tools and more: the ${ALL.length} projects of Laxman Bhattarai, mobile engineer.`, path: '/work/' });
