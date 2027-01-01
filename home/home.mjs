// The home page. What it says stands here at the top, and the page is put together below.
// A line left empty ('') is left off the page, so nothing unfinished ever shows.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { escape, icon } from '../blog/engine/rubber-md.js';
import { ICONS } from '../blog/art/icons.js';
import { SITE } from '../blog/pages.js';

const UPWORK = SITE.hire, GITHUB = 'https://github.com/erluxman', STORE = `${GITHUB}/luxstore/tree/main/products`, PLAY = 'https://play.google.com/store/apps/details?id=';

/* Your email or booking link, such as 'mailto:me@example.com'. It becomes the button "Write to me" in the last card. */
const CONTACT = '';

const NUMBERS = [['8+', 'years building mobile apps'], ['11,600+', 'hours worked on Upwork'], ['100%', 'job success on Upwork'], ['2,925', 'stars for my Flutter tips']];

/* drawing: a picture in img/ with its words in drawings.json. mine: what you built in it, in one sentence. */
const CLIENTS = [
  { drawing: 'toyanath-patro', name: 'Toyanath Patro', what: 'The Nepali calendar with 127 years in print behind it, now in your pocket. It turns Nepali dates into AD and works offline.', more: 'More than 100,000 downloads on Google Play. From my years at Gurkha Technology.', mine: '', link: [`${PLAY}com.toyanathpatro.gurkha`, 'Get it on Google Play'] },
  { drawing: 'yellowq', name: 'yellowQ', what: 'Field crews open their work orders, take photos and collect signatures, even where there is no signal.', more: 'On Android and iPhone. I lead its mobile work in Flutter.', mine: '', link: [`${PLAY}nl.yellowq`, 'Get it on Google Play'] },
  { drawing: 'goalnepal', name: 'GoalNepal', what: 'The app of Nepal’s football site: latest news, matches and expert views.', more: 'For the people who follow Nepali football at goalnepal.com.', mine: '', link: ['https://goalnepal.com/', 'Visit GoalNepal'] },
  { drawing: 'kazeel', name: 'Kazeel', what: 'People finish small tasks, like surveys, and earn rewards they can turn into cash.', more: 'An AI finds tasks that fit, and you choose what you share.', mine: '', link: ['https://app.kazeel.com/a/', 'Open Kazeel'] },
];
const OWN = [
  { drawing: 'focus-pilot', name: 'Focus Pilot', what: 'Put the phone face down and your focus time flies a real route. Pick it up and you hit turbulence.', more: 'Flutter, with Cloudflare behind it.', link: [`${STORE}/focus-pilot`, 'See the screens'] },
  { drawing: 'life-os', name: 'Life OS', what: 'Habits, focus, calendar and a journal in one calm app. What you write is encrypted on the phone.', more: 'Flutter over a Rust core, with Kotlin for the Android widgets.', link: [`${STORE}/productive`, 'See the screens'] },
  { drawing: 'dumblauncher', name: 'DumbLauncher', what: 'A plain Android home screen that asks you to breathe before you open an app.', more: 'Native Kotlin and Jetpack Compose, with 425 tests you can read.', link: [`${GITHUB}/dumblauncher`, 'Read the code'] },
  { drawing: 'career-growth', name: 'Career Growth', what: 'Shows how far you are from the role you want, and what to do about it today.', more: 'Flutter and Rust. An AI agent can suggest, but never send.', link: [`${STORE}/career-growth`, 'See the screens'] },
];
const AI = [
  { drawing: 'aira', name: 'Aira', what: 'Splits a job into small stages. An AI tool does each one, and you check it before the next begins.', more: 'Runs on your own computer and keeps its history in git. Open source.', link: [`${GITHUB}/bridza`, 'Read the code'] },
  { drawing: 'skill-router', name: 'Skill Router Desktop', what: 'Replays what an AI coding agent did, like a film, so you see which instructions helped.', more: 'Pure Rust, and it reads 10 different AI coding tools.', link: [`${STORE}/skill-router`, 'See how it works'] },
];
const TIPS = { drawing: 'awesome-flutter-tips', name: 'Awesome Flutter Tips', what: 'A hundred short Flutter tips, one a day for a hundred days. Developers have starred it 2,925 times.', more: 'Free on GitHub since 2020, and forked 248 times.', link: [`${GITHUB}/awesomefluttertips`, 'Read the tips'] };
const MORE = [
  { drawing: 'learn', name: 'Learn for macOS', what: 'Type what you see on the screen, and it gets clicked.', link: [`${GITHUB}/learn`, 'Get it free'] },
  { drawing: 'system-visualizer', name: 'System Visualizer', what: 'Draws a map of every screen and action in an app’s code.', link: [`${STORE}/system-visualizer`, 'Download it'] },
  { drawing: 'gitgraph', name: 'gitGraph', what: 'Shows what else a code change could break.', link: [`${GITHUB}/gitgraph`, 'Read the code'] },
  { drawing: 'evo-4', name: 'evo-4-omarchy', what: 'Makes one sound card work properly on Linux.', link: [`${GITHUB}/evo-4-omarchy`, 'Read the code'] },
];

/* Word for word from Upwork. by: the client's name, and photo: a square picture in img/, once they have said yes to both. */
const REVIEWS = [
  { lead: '…jokes don’t make code, luckily his code ain’t a joke.', words: 'He is a great freelancer to work with, his Flutter skills are amazing. […] On our app which he spend around 1000 hours working on, he worked in a team he personally created […] You can trust this guy with your project.', job: 'Flutter app, 2020 to 2021', by: '', photo: '' },
  { words: 'Laxman is an amazing person to work with. Other than being highly skilled in what he does, he is also very quick to communicate and build trust. I am really happy with his work and would like to work with him on future projects as well.', job: 'Live trivia app for Android, 2018', by: '', photo: '' },
  { words: 'He has great communication skills and is always available-- two traits that determines the success of any project. You will not go wrong with Laxman!', job: 'Step counter app, 2017', by: '', photo: '' },
  { words: 'Laxman is a nice man. Putting effort into work. He won’t let you down.', job: 'Flutter app, 2020 to 2022', by: '', photo: '' },
  { words: 'He will make your project work whatever it takes.', job: 'Flutter app, 2020', by: '', photo: '' },
];

/* ---------- the page ---------- */
const DRAWN = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'drawings.json'), 'utf8')), e = escape;
const down = `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS['arrow-down'][0]}</svg>`;
const star = `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="#f45d28" stroke="#8a2a00" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS.star[0]}</svg>`;
const go = ([href, words]) => `<a class="go" href="${e(href)}">${e(words)}${icon('arrow-up-right')}</a>`;
const art = (name) => `<div class="art" role="img" aria-label="${e(DRAWN[name].alt)}"><img src="/home/img/${name}.webp" alt="" width="1200" height="900" decoding="async" loading="lazy">${DRAWN[name].words}</div>`;
const about = (p) => `<h3>${e(p.name)}</h3><p class="what">${e(p.what)}</p>${[p.more, p.mine].filter(Boolean).map((t) => `<p class="how">${e(t)}</p>`).join('')}${go(p.link)}`;
const big = (p, n) => `<article class="big${n % 2 ? ' flip' : ''}"><div class="cell">${art(p.drawing)}</div><div class="tx">${about(p)}</div></article>`;
const small = (p) => `<article class="sm">${art(p.drawing)}${about(p)}</article>`;
const show = ([first, second, ...rest]) => `${[first, second].map(big).join('\n')}\n<div class="two">${rest.map(small).join('')}</div>`;
const who = (r) => `<figcaption class="who">${r.photo ? `<img class="headshot" src="/home/img/${e(r.photo)}" alt="" width="152" height="152" loading="lazy">` : ''}<div>${r.by ? `<p class="by">${e(r.by)}</p>` : ''}<p class="job">${e(r.job)}</p><span class="stars">${star.repeat(5)}<b>5.0</b></span></div></figcaption>`;
const review = (r) => `<figure class="R white rev"><blockquote>“${e(r.words)}”</blockquote>${who(r)}</figure>`;
const MONTH = 'January February March April May June July August September October November December'.split(' ');
const post = (p) => `<li><a href="/blog/${p.slug}/"><b>${e(p.title)}</b><span>${MONTH[p.date.slice(5, 7) - 1]} ${p.date.slice(0, 4)}</span></a></li>`;
const words = { title: 'Laxman Bhattarai | Mobile engineer, Flutter and Android', text: 'Laxman Bhattarai builds and rescues mobile apps in Flutter and native Android, with AI agents, Rust and Cloudflare where they help.' };

/* "posts" are the published ones, newest first */
export const home = (posts) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${words.title}</title>
<meta name="description" content="${words.text}">
<link rel="canonical" href="${SITE.address}/">
<meta property="og:title" content="${words.title}"><meta property="og:description" content="${words.text}"><meta property="og:type" content="website"><meta property="og:url" content="${SITE.address}/"><meta property="og:image" content="${SITE.address}${SITE.share}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:creator" content="@erluxman">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="preload" href="/blog/assets/poppins-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/home/img/hero-phone.webp" as="image">
<link rel="stylesheet" href="/home/home.css"><link rel="stylesheet" href="/blog/engine/rubber-md.css"><link rel="stylesheet" href="/blog/motion.css">
<noscript><style>.plane{opacity:1!important}</style></noscript>
</head>
<body>
<a class="skip" href="#mobile">Skip to the work</a>
<header class="wrap"><a class="me" href="/" aria-label="${SITE.name}, home"><span class="R white lb"><img src="/blog/assets/me-small.webp" alt="" width="132" height="132"></span><b>${SITE.name}</b></a><nav aria-label="Main"><a href="#mobile">Mobile</a><a href="#reviews">Reviews</a><a href="#ai">AI</a><a href="#more">More</a><a href="/blog/">Blog</a></nav><a class="R white btn hire" href="${UPWORK}">Hire on Upwork</a></header>
<main>
<div class="wrap hero"><div><h1>Mobile apps, built or rescued, start to finish.</h1><p class="lead">I’m Laxman, a mobile engineer in Kathmandu. Eight years of Flutter and native Android, and I build with AI agents, Rust and Cloudflare where they help.</p><div class="row"><a class="R dark btn" href="${UPWORK}">Hire on Upwork${icon('arrow-up-right')}</a><a class="R white btn" href="#mobile">See the work${down}</a></div></div>
<div class="pic" role="img" aria-label="A plane takes off out of a phone screen, with an AI tile and a code tile beside it."><img src="/home/img/hero-phone.webp" alt="" width="1200" height="1085" fetchpriority="high"><img class="plane" style="opacity:0" src="/home/img/hero-plane.webp" alt="" width="1200" height="1085"></div></div>
<div class="wrap"><div class="R white nums">${NUMBERS.map(([n, t]) => `<div><b data-count>${n}</b><span>${t}</span></div>`).join('')}</div></div>
<section id="mobile" class="wrap"><h2>Mobile comes first</h2><p class="sub">Client apps first, in Flutter and native Android.</p>
${show(CLIENTS)}</section>
<section id="reviews" class="wrap"><h2>What clients say</h2><p class="sub">In their own words, on Upwork. Of my 15 rated jobs there, 13 got the full five stars.</p>
<figure class="R purple star"><blockquote><p class="hl">“${e(REVIEWS[0].lead)}</p><p class="more">${e(REVIEWS[0].words)}”</p></blockquote>${who(REVIEWS[0])}</figure>
<div class="revs">${REVIEWS.slice(1).map(review).join('')}</div><p class="all">${go([UPWORK, 'Read them all on Upwork'])}</p></section>
<section id="own" class="wrap"><h2>And apps of my own</h2><p class="sub">From a focus timer to a whole home screen.</p>
${show(OWN)}</section>
<section id="ai" class="wrap"><h2>AI that people stay in charge of</h2><p class="sub">The AI does the work, and a person keeps the last word.</p>
<div class="two">${AI.map(small).join('')}</div></section>
<section class="wrap">${big(TIPS, 0)}</section>
<section id="more" class="wrap"><h2>And whatever else needed building</h2><p class="sub">A Mac app, a code map, a browser extension and a sound card that wouldn’t behave.</p>
<div class="four">${MORE.map(small).join('')}</div></section>
${posts.length ? `<section class="wrap"><h2>From the blog</h2><ul class="posts">${posts.filter((p) => !p.series).slice(0, 3).map(post).join('')}</ul><p class="all"><a class="go" href="/blog/">${posts.length === 1 ? 'The blog' : `All ${posts.length} posts`}${icon('arrow-right')}</a></p></section>` : ''}
<div class="wrap"><div class="R dark end"><div><h2>Have an app to build or rescue?</h2><p>I’m Top Rated Plus on Upwork, and open to senior and lead remote roles or short sprints.</p><div class="row"><a class="R white btn" href="${UPWORK}">Hire on Upwork${icon('arrow-up-right')}</a>${CONTACT ? `<a class="R orange btn" href="${e(CONTACT)}">Write to me</a>` : ''}</div></div>
<div><div class="clock"><div><b id="ktm">GMT+5:45</b><span>in Kathmandu</span></div><div id="youbox" hidden><b id="you"></b><span>where you are</span></div></div><p class="diff">Good overlap with Europe and Asia, and used to working with US teams.</p></div></div></div>
</main>
<footer class="wrap foot"><a href="${UPWORK}">Upwork</a><a href="${GITHUB}">GitHub</a><a href="${GITHUB}/luxstore">Lux Store</a><a href="/blog/">Blog</a><a href="https://x.com/erluxman">X</a><span>${SITE.name}, erluxman</span></footer>
<script type="module" src="/home/home.js"></script>
</body>
</html>
`;
