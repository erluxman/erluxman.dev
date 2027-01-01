// Every drawing that can stand on top of a post. Each has fields, and its picture is drawn from their values.
// A post keeps the values it changed in its own top lines, so one drawing can look different on every post:
//   cover: bars
//   cover-title: Build time
//   cover-bars: Before; 80; coral | After; 30; mint
import { escape, paint } from '../engine/rubber-md.js';
import { Draw, INK, PALETTE, PAPER, fit, light } from './kit.js';
import { ICONS } from './icons.js';

/* ---------- fields ---------- */
const field = (type) => (key, label, start, more = {}) => ({ type, key, label, start, ...more });
const text = (key, label, start, max = 24) => field('text')(key, label, start, { max });
const color = field('color'), icon = field('icon'), code = field('code');
const number = (key, label, start, min, max) => field('number')(key, label, start, { min, max });
const link = (key, label) => field('link')(key, label, ''); // what it belongs to presses like a button once this is filled in
const rows = (key, label, start, cells, min, max, one) => field('rows')(key, label, start, { cells: [...cells, link('link', 'Link')], min, max, one });
const clean = (v) => String(v).replace(/[;|]/g, ',').replace(/\s+/g, ' ').trim();

/* ---------- the drawings ---------- */
const spread = (n, size, gap, middle) => Array.from({ length: n }, (_, i) => middle + (i - (n - 1) / 2) * (size + gap) - size / 2);
const phoneTop = (d, x, y, w, h, screen) => d.box(x, y, w, h, 'dark', 80, 18).flat(x + 20, y + 20, w - 40, h - 40, screen, 60);

export const DRAWINGS = {
  ai: {
    name: 'Slot machine',
    fields: [text('sign', 'Sign', 'AI tools'), icon('sign-icon', 'Sign icon', 'bot'), link('sign-link', 'Sign link'), color('machine', 'Machine', 'orange'), rows('reels', 'Reels', 'check; green | check; green | x; coral', [icon('icon', 'Icon', 'check'), color('color', 'Color', 'green')], 3, 3, 'Reel'), text('button', 'Button', 'One more'), color('button-color', 'Button color', 'yellow'), link('button-link', 'Button link'), color('lever', 'Lever', 'coral')],
    alt: (v) => `A slot machine with the sign “${v.sign}”, three reels and a button that says ${v.button}.`,
    draw(d, v) {
      d.groove('M900 520 L1000 520 Q1046 520 1046 474 L1046 250', 40, '#3a3740', '#121015').dot(1046, 212, 74, v.lever, 16);
      d.box(120, 130, 800, 700, v.machine, 96, 20);
      d.link(v['sign-link'], v.sign, () => d.box(300, 50, 440, 150, 'dark', 52, 15).raise(338, 80, 84, v['sign-icon'], 2.3).text(446, 143, v.sign, 56, { color: PAPER, max: 256 }));
      d.box(180, 244, 680, 330, 'white', 46, 12);
      v.reels.forEach((r, i) => { const x = 212 + i * 212; d.well(x, 276, 192, 266, '#eedcc8', '#b98f66', 30).link(r.link, `Reel ${i + 1}`, () => d.box(x + 22, 335, 148, 148, r.color, 36, 11).icon(x + 50, 363, 92, r.icon, r.color, 2.9)); for (const y of [278, 522]) d.flat(x + 34, y, 124, 20, '#cdb69c', 10); });
      d.link(v['button-link'], v.button, () => d.box(180, 622, 440, 150, v['button-color'], 75, 14).text(400, 715, v.button, 54, { on: v['button-color'], at: 'middle', max: 370 }));
      d.well(668, 640, 192, 114, PALETTE[v.machine][1], '#2b1206', 38); for (const [x, y] of [[690, 668], [748, 660], [790, 680]]) d.dot(x + 24, y + 30, 27, 'yellow', 7);
    },
  },
  notifier: {
    name: 'One to many',
    fields: [icon('from-icon', 'Start icon', 'bell-ring'), color('from-color', 'Start color', 'purple'), text('from', 'Start words', 'Data changes'), link('from-link', 'Start link'), rows('to', 'Goes to', 'Redraw; refresh-cw; cyan | Redraw; refresh-cw; yellow | Redraw; refresh-cw; mint', [text('label', 'Words', 'Redraw', 14), icon('icon', 'Icon', 'refresh-cw'), color('color', 'Color', 'cyan')], 1, 3, 'Tile')],
    alt: (v) => `${v.from}, with lines to ${v.to.map((t) => t.label).join(', ')}.`,
    draw(d, v) {
      const tops = spread(v.to.length, 190, 70, 425); tops.forEach((y) => d.bend(420, 420, 760, y + 90));
      d.link(v['from-link'], v.from, () => d.box(90, 230, 380, 380, v['from-color'], 80, 18).icon(165, 300, 230, v['from-icon'], v['from-color'], 1.9).words(280, 700, v.from, 50, { max: 400 }));
      v.to.forEach((t, i) => d.link(t.link, t.label, () => d.box(740, tops[i], 390, 190, t.color, 46, 14).icon(776, tops[i] + 43, 104, t.icon, t.color, 2.3).words(908, tops[i] + 95, t.label, 46, { on: t.color, at: 'start', max: 200 })));
    },
  },
  habits: {
    name: 'Days in a row',
    fields: [number('count', 'Tiles', 120, 1, 120), color('color', 'Tile color', 'green'), link('tiles-link', 'Tiles link'), icon('icon', 'Big icon', 'sunrise'), color('icon-color', 'Big icon color', 'orange'), text('label', 'Words under it', 'Before 5 AM'), link('icon-link', 'Big icon link'), icon('small-icon', 'Small icon', 'footprints'), text('line', 'Small words', '120 days in a row', 30), link('small-link', 'Small icon link')],
    alt: (v) => `${v.count} tiles in rows, next to the words ${v.label} and ${v.line}.`,
    draw(d, v) {
      d.link(v['tiles-link'], `${v.count} tiles`, () => { d.box(70, 110, 670, 690, 'white', 64, 17); for (let i = 0; i < v.count; i++) d.box(109 + (i % 10) * 60, 140 + Math.floor(i / 10) * 53, 48, 42, v.color, 12, 4.5); });
      d.link(v['icon-link'], v.label, () => d.tile(810, 110, 320, v['icon-color'], v.icon, 1.9).words(970, 475, v.label, 48, { max: 340 }));
      d.link(v['small-link'], v.line, () => d.tile(810, 560, 128, 'dark', v['small-icon'], 2.3).words(962, 627, v.line, 41, { at: 'start', max: 200 }));
    },
  },
  unbrick: {
    name: 'Phone and cable',
    fields: [color('bricks', 'Bricks', 'orange'), color('screen', 'Screen behind them', 'mint'), number('holes', 'Bricks knocked out', 4, 0, 12), link('phone-link', 'Phone link'), icon('icon', 'Icon', 'laptop'), color('icon-color', 'Icon color', 'cyan'), text('label', 'Words under it', 'Mac or Linux'), link('icon-link', 'Icon link'), text('command', 'Command', './flash_all.sh', 28), link('command-link', 'Command link')],
    alt: (v) => `A phone with a wall of bricks on its screen, joined by a cable to ${v.label}, which runs ${v.command}.`,
    draw(d, v) {
      d.groove('M480 640 L600 640 Q660 640 660 580 L660 420 Q660 360 720 360 L760 360', 22, '#3a3740', '#121015');
      const gone = ['4.1', '5.0', '5.1', '6.1', '4.2', '5.2', '6.2', '6.0', '3.1', '4.0', '3.2', '7.1'].slice(0, v.holes); let wall = '';
      for (let r = 0; r < 10; r++) for (let c = 0; c < 4; c++) if (!gone.includes(`${r}.${c}`)) { const x = c * 124 - (r % 2 ? 62 : 0), y = 2 + r * 77; wall += `<div class="R ${v.bricks}" style="left:${(x / 3.6).toFixed(2)}%;top:${(y / 7.6).toFixed(2)}%;width:${(118 / 3.6).toFixed(2)}%;height:${(71 / 7.6).toFixed(2)}%;border-radius:calc(13*var(--u));--k:calc(7*var(--u))"></div>`; }
      d.link(v['phone-link'], 'The phone', () => phoneTop(d, 90, 50, 400, 800, PALETTE[v.screen][0]).flush().parts.push(`<div class="clip" style="left:${110 / 12}%;top:${70 / 9}%;width:30%;height:${760 / 9}%;border-radius:calc(60*var(--u))">${wall}</div>`));
      d.link(v['icon-link'], v.label, () => d.tile(740, 130, 390, v['icon-color'], v.icon, 1.8).words(935, 583, v.label, 50, { max: 400, lines: 1 }));
      d.link(v['command-link'], v.command, () => d.box(600, 680, 530, 130, 'dark', 42, 13).text(865, 760, v.command, 48, { color: PAPER, at: 'middle', max: 460 }));
    },
  },
  journey: {
    name: 'Winding road',
    fields: [color('ground', 'Ground', 'blue'), text('start', 'First number', '1', 3), text('start-label', 'Start', 'April 5', 16), color('start-color', 'Start color', 'yellow'), link('start-link', 'Start link'), text('end', 'End', 'Day 100', 14), text('end-label', 'Under the end', 'July 14', 18), icon('end-icon', 'End icon', 'flag'), color('end-color', 'End color', 'orange'), link('end-link', 'End link'), icon('middle-icon', 'Halfway icon', 'star'), text('middle', 'Halfway', '50', 10), link('middle-link', 'Halfway link')],
    alt: (v) => `A road winds from ${v['start-label']} to ${v.end}, ${v['end-label']}.`,
    draw(d, v) {
      const road = 'M190 690 L820 690 C1010 690 1010 480 820 480 L380 480 C200 480 200 270 380 270 L800 270', on = v.ground;
      d.box(70, 70, 1060, 760, on, 90, 18).groove(road, 64).add(`<path d="${road}" fill="none" stroke="#fff8ef" stroke-width="9" stroke-linecap="round" stroke-dasharray="2 34"/>`);
      d.link(v['start-link'], v['start-label'], () => d.box(122, 622, 136, 136, v['start-color'], 34, 12).text(190, 718, v.start, 80, { on: v['start-color'], at: 'middle', max: 106 }).text(296, 774, v['start-label'], 44, { on, max: 440 }));
      d.link(v['end-link'], v.end, () => d.tile(800, 150, 240, v['end-color'], v['end-icon'], 2).text(764, 166, v.end, 54, { on, at: 'end', max: 560 }).text(764, 216, v['end-label'], 42, { on, at: 'end', max: 560 }));
      d.link(v['middle-link'], v.middle, () => d.dot(600, 480, 44, 'pink', 9).raise(574, 454, 52, v['middle-icon'], 2.4).text(600, 580, v.middle, 44, { on, at: 'middle', max: 380 }));
    },
  },
  kotlin: {
    name: 'Long to short',
    fields: [number('lines', 'Lines on the page', 13, 1, 13), text('left', 'Under the page', '50 lines of Java', 22), link('left-link', 'Page link'), icon('icon', 'Middle icon', 'arrow-right'), text('word', 'Word', 'data', 14), color('color', 'Word color', 'purple'), text('right', 'Under the word', '1 word of Kotlin', 22), link('right-link', 'Word link')],
    alt: (v) => `A long page, ${v.left}, next to one tile with the word ${v.word}, ${v.right}.`,
    draw(d, v) {
      const long = [250, 300, 210, 330, 280, 180, 310, 240, 330, 200, 270, 310, 160];
      d.link(v['left-link'], v.left, () => { d.box(80, 60, 430, 640, 'white', 52, 16); for (let i = 0; i < v.lines; i++) d.flat(126 + (i % 3 ? 26 : 0), 106 + i * 44, long[i], 20, ['#cdb69c', '#e0a07a', '#cdb69c', '#b9a3d6'][i % 4], 10); d.text(295, 800, v.left, 50, { at: 'middle', max: 500 }); });
      d.dot(600, 380, 58, 'dark', 12).raise(566, 346, 68, v.icon, 2.6);
      d.link(v['right-link'], v.right, () => d.box(700, 220, 430, 320, v.color, 76, 18).words(915, 380, v.word, 112, { on: v.color, max: 360 }).text(915, 800, v.right, 50, { at: 'middle', max: 470 }));
    },
  },
  'awesome-flutter-tips': {
    name: 'Pile and star',
    fields: [number('count', 'Tiles', 100, 1, 100), text('label', 'Under the tiles', '100 tips', 18), color('tiles', 'Main tile color', 'blue'), link('tiles-link', 'Tiles link'), icon('icon', 'Icon', 'star'), color('color', 'Card color', 'yellow'), text('number', 'Number', '2,925', 8), text('under', 'Under the number', 'GitHub stars', 20), link('card-link', 'Card link')],
    alt: (v) => `${v.count} small tiles, ${v.label}, beside a card that says ${v.number} ${v.under}.`,
    draw(d, v) {
      const set = v.tiles === 'blue' ? ['blue', 'cyan', 'blue', 'sky'] : [v.tiles, v.tiles, 'white', v.tiles];
      d.link(v['tiles-link'], v.label, () => { for (let i = 0; i < v.count; i++) d.box(70 + (i % 10) * 56, 150 + Math.floor(i / 10) * 56, 44, 44, set[((i % 10) * 3 + Math.floor(i / 10)) % 4], 11, 4.5); d.text(345, 810, v.label, 60, { at: 'middle', max: 560 }); }, [345 + Math.min(280, fit(v.label, 60, 560).size * v.label.length * 0.3) + 50, 790]);
      d.link(v['card-link'], `${v.number} ${v.under}`, () => d.box(710, 150, 420, 548, v.color, 80, 18).icon(790, 196, 260, v.icon, v.color, 1.9).text(920, 560, v.number, 84, { on: v.color, at: 'middle', max: 360 }).text(920, 628, v.under, 44, { on: v.color, at: 'middle', max: 360, weight: 500 }));
    },
  },

  'big-number': {
    name: 'Big number',
    fields: [text('number', 'Number', '100', 7), text('label', 'What it counts', 'tips in 100 days', 32), color('color', 'Color', 'yellow'), link('card-link', 'Card link'), icon('icon', 'Icon', 'lightbulb'), color('icon-color', 'Icon color', 'orange'), link('icon-link', 'Icon link'), text('note', 'Note', 'Flutter', 18), link('note-link', 'Note link')],
    alt: (v) => `The number ${v.number}, ${v.label}.`,
    draw(d, v) {
      d.link(v['card-link'], `${v.number} ${v.label}`, () => d.box(130, 160, 940, 610, v.color, 110, 22).text(600, 535, v.number, 360, { on: v.color, at: 'middle', max: 800 }).words(600, 655, v.label, 66, { on: v.color, max: 800, lines: 1 }));
      d.link(v['icon-link'], v.icon.replaceAll('-', ' '), () => d.tile(60, 60, 230, v['icon-color'], v.icon, 2.1));
      if (v.note) { const w = Math.min(460, Math.max(220, fit(v.note, 46, 380).size * v.note.length * 0.62 + 90)); d.link(v['note-link'], v.note, () => d.box(1130 - w, 700, w, 124, 'dark', 62, 14).text(1130 - w / 2, 778, v.note, 46, { color: PAPER, at: 'middle', max: w - 70 })); }
    },
  },
  bars: {
    name: 'Bar chart',
    fields: [text('title', 'Title', 'Cups of tea', 30), rows('bars', 'Bars', 'Mon; 2; cyan | Tue; 3; mint | Wed; 5; yellow | Thu; 4; purple', [text('label', 'Name', 'New', 10), number('value', 'Value', 3, 0, 1e6), color('color', 'Color', 'cyan')], 2, 6, 'Bar'), text('unit', 'After each value', '', 5), link('card-link', 'Chart link')],
    alt: (v) => `A bar chart, ${v.title}: ${v.bars.map((b) => `${b.label} ${b.value}${v.unit}`).join(', ')}.`,
    draw(d, v) {
      const top = Math.max(...v.bars.map((b) => b.value), 1e-9), n = v.bars.length, gap = n > 4 ? 30 : 46, w = Math.min(190, (920 - gap * (n - 1)) / n), xs = spread(n, w, gap, 600), base = v.title ? 715 : 715, tall = v.title ? 380 : 480;
      d.link(v['card-link'], v.title || 'The chart', () => d.box(70, 60, 1060, 780, 'white', 80, 18).text(140, 180, v.title, 62, { max: 920 }).flat(130, base + 4, 940, 8, '#d3ab80', 4));
      v.bars.forEach((b, i) => { const h = Math.max(28, tall * b.value / top); d.link(b.link, `${b.label} ${b.value}${v.unit}`, () => d.box(xs[i], base - h, w, h, b.color, Math.min(34, w * 0.2, h / 2), 13).text(xs[i] + w / 2, base - h - 22, `${b.value.toLocaleString('en-US')}${v.unit}`, 50, { at: 'middle', max: w + gap * 0.8 }).text(xs[i] + w / 2, 784, b.label, 42, { at: 'middle', max: w + gap * 0.7 }), [xs[i] + w / 2, base - Math.min(60, h / 2)]); });
    },
  },
  versus: {
    name: 'This or that',
    fields: [text('left', 'Left', 'setState', 20), icon('left-icon', 'Left icon', 'hammer'), color('left-color', 'Left color', 'cyan'), text('left-note', 'Left note', 'Small screens', 28), link('left-link', 'Left link'), text('middle', 'Middle', 'VS', 4), link('middle-link', 'Middle link'), text('right', 'Right', 'Provider', 20), icon('right-icon', 'Right icon', 'boxes'), color('right-color', 'Right color', 'pink'), text('right-note', 'Right note', 'Whole apps', 28), link('right-link', 'Right link')],
    alt: (v) => `${v.left} ${v.middle} ${v.right}.`,
    draw(d, v) {
      for (const [side, x] of [['left', 60], ['right', 620]]) { const on = v[`${side}-color`]; d.link(v[`${side}-link`], v[side], () => d.box(x, 90, 520, 720, on, 90, 20).icon(x + 130, 160, 260, v[`${side}-icon`], on, 1.9).words(x + 260, 545, v[side], 78, { on, max: 430 }).words(x + 260, 710, v[`${side}-note`], 42, { on, max: 420, weight: 500 })); }
      d.link(v['middle-link'], v.middle, () => d.dot(600, 400, 104, 'dark', 17).text(600, 430, v.middle, 86, { color: PAPER, at: 'middle', max: 150 }));
    },
  },
  code: {
    name: 'Code window',
    fields: [text('file', 'File name', 'main.dart', 26), code('code', 'Code', 'void main() {\n  runApp(\n    const MyApp(),\n  );\n}'), link('code-link', 'Window link'), icon('icon', 'Corner icon', 'terminal'), color('color', 'Corner color', 'orange'), link('icon-link', 'Corner link')],
    alt: (v) => `A code window with ${v.file}.`,
    draw(d, v) {
      const lines = v.code.split('\n').slice(0, 9), long = Math.max(...lines.map((l) => [...l].length), 1), z = Math.min(64, 940 / (long * 0.612), 560 / (lines.length * 1.42));
      d.link(v['code-link'], v.file, () => d.box(70, 60, 1060, 780, 'dark', 80, 20).dot(146, 134, 20, 'coral', 5).dot(206, 134, 20, 'yellow', 5).dot(266, 134, 20, 'green', 5).text(600, 150, v.file, 42, { color: '#cdb69c', at: 'middle', max: 520, weight: 500 }).flat(110, 192, 980, 4, '#4a4650', 2).flush().parts.push(`<pre class="mono" style="left:${(120 / 12).toFixed(2)}%;top:${((222 + Math.max(0, 560 - lines.length * z * 1.42) / 2) / 9).toFixed(2)}%;font-size:calc(${z.toFixed(1)}*var(--u))">${paint(lines.join('\n'))}</pre>`));
      d.link(v['icon-link'], v.icon.replaceAll('-', ' '), () => d.tile(930, 640, 220, v.color, v.icon, 2.1));
    },
  },
  steps: {
    name: 'Steps',
    fields: [rows('steps', 'Steps', 'Plug in; usb; cyan | Unlock; lock-open; yellow | Flash; zap; mint | Restart; refresh-cw; purple', [text('label', 'Words', 'Next', 22), icon('icon', 'Icon', 'check'), color('color', 'Color', 'cyan')], 2, 5, 'Step')],
    alt: (v) => `${v.steps.length} steps: ${v.steps.map((s) => s.label).join(', ')}.`,
    draw(d, v) {
      const n = v.steps.length, z = n > 4 ? 216 : n > 3 ? 236 : 290, pitch = n > 1 ? (1060 - z) / (n - 1) : 0, at = v.steps.map((_, i) => [70 + i * pitch, i % 2 ? 470 : 110]);
      for (let i = 1; i < n; i++) { // out of the side and into the top on the way down, out of the top and into the side on the way up
        const [x1, y1] = at[i - 1], [x2, y2] = at[i], side = Math.min(y1, y2) + z / 2;
        d.groove(y2 > y1 ? `M${x1 + z - 20} ${side} H${x2 + z * 0.34 - 40} Q${x2 + z * 0.34} ${side} ${x2 + z * 0.34} ${side + 40} V${y2 + 20}` : `M${x1 + z * 0.66} ${y1 + 20} V${side + 40} Q${x1 + z * 0.66} ${side} ${x1 + z * 0.66 + 40} ${side} H${x2 + 20}`, 24);
      }
      v.steps.forEach((s, i) => { const [x, y] = at[i], f = fit(s.label, 46, Math.min(pitch * 1.25, 420) || 420, 2); d.link(s.link, s.label, () => d.tile(x, y, z, s.color, s.icon, 2).box(x - 22, y - 26, 84, 84, 'dark', 26, 9).text(x + 20, y + 34, String(i + 1), 50, { color: PAPER, at: 'middle' }).words(x + z / 2, y + z + 62 + (f.rows.length - 1) * f.size * 0.5, s.label, 46, { max: Math.min(pitch * 1.25, 420) || 420 })); });
    },
  },
  checklist: {
    name: 'Checklist',
    fields: [text('title', 'Title', 'Before you ship', 26), rows('items', 'Points', 'Tests pass; yes | Icons and splash; yes | Release notes; yes | Coffee break; no', [text('label', 'Words', 'New point', 30), field('choice')('done', 'Done', 'yes', { options: ['yes', 'no', 'open'] })], 2, 5, 'Point'), color('color', 'Clip color', 'blue'), link('title-link', 'Title link'), icon('icon', 'Clip icon', 'rocket'), link('icon-link', 'Clip icon link')],
    alt: (v) => `A checklist, ${v.title}: ${v.items.map((i) => i.label).join(', ')}.`,
    draw(d, v) {
      const n = v.items.length, step = Math.min(128, 560 / n), first = 250 + (560 - step * n) / 2;
      d.box(110, 90, 980, 760, 'white', 84, 20).link(v['title-link'], v.title, () => d.box(170, 30, 620, 150, v.color, 56, 16).text(226, 127, v.title, 62, { on: v.color, max: 510 }));
      d.link(v['icon-link'], v.icon.replaceAll('-', ' '), () => d.tile(880, 20, 190, 'dark', v.icon, 2.2));
      v.items.forEach((it, i) => {
        const y = first + i * step, z = Math.min(88, step * 0.72), on = { yes: 'green', no: 'coral' }[it.done];
        d.link(it.link, it.label, () => {
          if (on) d.tile(176, y + (step - z) / 2, z, on, it.done === 'yes' ? 'check' : 'x', 3.1, 0.66); else d.well(176, y + (step - z) / 2, z, z, '#eedcc8', '#b98f66', z * 0.24);
          d.words(176 + z + 38, y + step / 2, it.label, 54, { at: 'start', max: 700, lines: 1 });
        }, [1014, y + step / 2]); if (i < n - 1) d.flat(176, y + step - 2, 850, 4, '#ecd8c2', 2);
      });
    },
  },
  phone: {
    name: 'Phone and headline',
    fields: [text('headline', 'Headline', 'Widgets you will use daily', 48), icon('icon', 'Icon over it', 'smartphone'), color('icon-color', 'Icon color', 'orange'), link('headline-link', 'Headline link'), text('bar', 'App name', 'My app', 14), color('bar-color', 'App bar', 'blue'), link('bar-link', 'App name link'), rows('apps', 'On the screen', 'heart; coral | star; yellow | map-pin; mint | camera; purple', [icon('icon', 'Icon', 'star'), color('color', 'Color', 'yellow')], 1, 6, 'Tile'), text('button', 'Button', 'Get started', 16), color('button-color', 'Button color', 'dark'), link('button-link', 'Button link')],
    alt: (v) => `A phone beside the words ${v.headline}.`,
    draw(d, v) {
      const n = v.apps.length, over = Math.ceil(n / 2), z = Math.min(150, (460 - (over - 1) * 22) / over), ys = spread(over, z, 22, 445);
      phoneTop(d, 80, 30, 420, 840, '#fff8ef'); d.link(v['bar-link'], v.bar, () => d.box(114, 64, 352, 112, v['bar-color'], 46, 9).text(290, 136, v.bar, 46, { on: v['bar-color'], at: 'middle', max: 310 }));
      v.apps.forEach((a, i) => { const alone = n % 2 && i === n - 1; d.link(a.link, a.icon.replaceAll('-', ' '), () => d.tile(alone ? 290 - z / 2 : 290 + (i % 2 ? 12 : -12 - z), ys[Math.floor(i / 2)], z, a.color, a.icon, 2.2)); });
      d.link(v['button-link'], v.button, () => d.box(130, 714, 320, 96, v['button-color'], 48, 11).text(290, 777, v.button, 40, { on: v['button-color'], at: 'middle', max: 270 }));
      d.link(v['headline-link'], v.headline, () => d.tile(580, 110, 190, v['icon-color'], v.icon, 2.1).words(580, 560, v.headline, 104, { at: 'start', max: 560, lines: 4, lead: 1.1 }));
    },
  },
  ring: {
    name: 'Ring',
    fields: [number('percent', 'Percent', 75, 0, 100), text('inside', 'Under the number', 'done', 14), color('color', 'Ring color', 'mint'), link('ring-link', 'Ring link'), text('headline', 'Words beside it', 'Most of it is habit', 40), rows('notes', 'Notes', 'Habit; mint | Talent; cream', [text('label', 'Words', 'New', 20), color('color', 'Color', 'cream')], 0, 3, 'Note')],
    alt: (v) => `A ring filled to ${v.percent} percent, ${v.inside}. ${v.headline}.`,
    draw(d, v) {
      const r = 205, all = 2 * Math.PI * r, part = all * v.percent / 100, [face, deep] = PALETTE[v.color], arc = (dy, w, c, more = '') => `<circle cx="335" cy="${450 + dy}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${part.toFixed(1)} ${all.toFixed(1)}" transform="rotate(-90 335 ${450 + dy})"${more}/>`;
      d.link(v['ring-link'], `${v.percent}% ${v.inside}`, () => {
        d.dot(335, 450, 290, 'white', 20).add(`<circle cx="335" cy="450" r="${r}" fill="none" stroke="#b98f66" stroke-width="102"/><circle cx="335" cy="454" r="${r}" fill="none" stroke="#eedcc8" stroke-width="94"/>`);
        if (v.percent) d.add(arc(13, 86, '#58341a', ' opacity=".3"') + arc(7, 82, deep) + arc(0, 82, face));
        d.text(335, 482, `${v.percent}%`, 104, { at: 'middle', max: 270 }).text(335, 538, v.inside, 40, { at: 'middle', max: 240, weight: 500 });
      }, [540, 245]);
      const n = v.notes.length; d.words(690, n ? 330 : 450, v.headline, 84, { at: 'start', max: 450, lines: 4, lead: 1.1 });
      v.notes.forEach((t, i) => d.link(t.link, t.label, () => d.box(690, 560 + i * 92, 64, 64, t.color, 18, 7).text(780, 606 + i * 92, t.label, 44, { max: 300 }), [1120, 592 + i * 92]));
    },
  },
  chat: {
    name: 'Conversation',
    fields: [rows('talk', 'Messages', 'Is it done yet?; left; yellow | Almost. One more prompt.; right; blue | You said that an hour ago.; left; yellow', [text('words', 'Words', 'New message', 60), field('choice')('side', 'Side', 'left', { options: ['left', 'right'] }), color('color', 'Color', 'white')], 1, 3, 'Message'), icon('left-icon', 'Who is left', 'user'), color('left-color', 'Left color', 'orange'), link('left-link', 'Left person’s link'), icon('right-icon', 'Who is right', 'bot'), color('right-color', 'Right color', 'dark'), link('right-link', 'Right person’s link')],
    alt: (v) => `A conversation: ${v.talk.map((t) => `“${t.words}”`).join(' ')}`,
    draw(d, v) {
      const n = v.talk.length, h = n > 2 ? 214 : 260, ys = spread(n, h, 46, 450);
      v.talk.forEach((t, i) => {
        const right = t.side === 'right', f = fit(t.words, n > 2 ? 58 : 72, 720, n > 2 ? 2 : 3), y = ys[i], x = right ? 120 : 270;
        d.link(t.link, t.words, () => d.box(x, y, 810, h, t.color, right ? [70, 70, 18, 70] : [70, 70, 70, 18], 17).words(x + 405, y + h / 2 - 2, t.words, f.size, { on: t.color, max: 720, lines: n > 2 ? 2 : 3 }));
        d.link(v[`${t.side}-link`], t.side === 'left' ? 'The person on the left' : 'The person on the right', () => d.tile(right ? 970 : 60, y + h - 170, 170, v[`${t.side}-color`], v[`${t.side}-icon`], 2.2));
      });
    },
  },
  keys: {
    name: 'Keyboard',
    fields: [text('word', 'Word', 'FLUTTER', 12), color('first', 'Key color', 'cyan'), color('second', 'Second key color', 'yellow'), link('word-link', 'Word link'), text('bar', 'On the long key', '100 days of tips', 30), color('bar-color', 'Long key color', 'dark'), link('bar-link', 'Long key link')],
    alt: (v) => `Keyboard keys that spell ${v.word}, and a long key that says ${v.bar}.`,
    draw(d, v) {
      const all = [...v.word], per = all.length > 7 ? Math.ceil(all.length / 2) : Math.max(all.length, 1), lines = [all.slice(0, per), all.slice(per)].filter((l) => l.length), gap = 20, z = Math.min(250, (1080 - gap * (per - 1)) / per), tall = Math.min(z * (lines.length > 1 ? 1.12 : 1.7), 290), bar = v.bar ? 190 : 0, full = lines.length * tall + (lines.length - 1) * gap + (bar && bar + 26), y0 = 450 - full / 2;
      const cap = (x, y, w, h, on, t, size) => d.box(x, y, w, h, on, Math.min(w, h) * 0.2, 17).box(x + 14, y + 9, w - 28, h - 34, on, Math.min(w, h) * 0.2 - 14, 5).text(x + w / 2, y + h / 2 - 8 + size * 0.35, t, size, { on, at: 'middle', max: w - 46 });
      d.link(v['word-link'], v.word, () => lines.forEach((l, r) => spread(l.length, z, gap, 600).forEach((x, i) => { if (l[i].trim()) cap(x, y0 + r * (tall + gap), z, tall, (i + r) % 2 ? v.second : v.first, l[i], z * 0.6); })), [600 + (lines[0]?.length * (z + gap) - gap) / 2, y0]);
      if (bar) d.link(v['bar-link'], v.bar, () => cap(150, y0 + full - bar, 900, bar, v['bar-color'], v.bar, 70));
    },
  },
};

/* ---------- values: read from a post's top lines, and written back ---------- */
function read(f, given) {
  if (given === undefined) given = f.start;
  const s = String(given);
  switch (f.type) {
    case 'color': return Object.hasOwn(PALETTE, s) ? s : f.start;
    case 'icon': return Object.hasOwn(ICONS, s) ? s : f.start;
    case 'choice': return f.options.includes(s) ? s : f.start;
    case 'number': { const n = Number(s.replace(/,/g, '')); return s.trim() && Number.isFinite(n) ? Math.min(f.max, Math.max(f.min, n)) : f.start; }
    case 'link': return s.trim().replace(/[\s;|]/g, encodeURIComponent).slice(0, 500);
    case 'code': return s.replace(/\\(n|\\)/g, (_, c) => (c === 'n' ? '\n' : '\\')).slice(0, 700);
    case 'rows': {
      const list = s.trim() ? s.split('|').slice(0, f.max).map((row) => { const cells = row.split(';').map((c) => c.trim()); return Object.fromEntries(f.cells.map((c, i) => [c.key, read(c, cells[i])])); }) : [];
      return list.length >= f.min ? list : read(f, f.start);
    }
    default: return [...s].slice(0, f.max).join('');
  }
}
export function write(f, v) {
  if (f.type === 'rows') return v.map((row) => f.cells.map((c) => write(c, row[c.key])).join('; ').replace(/(; *)+$/, '')).join(' | ');
  if (f.type === 'code') return v.replace(/\\/g, '\\\\').replace(/\n/g, '\\n');
  return f.type === 'text' ? clean(v) : f.type === 'link' ? read(f, v) : String(v);
}
export const isDrawing = (name) => Object.hasOwn(DRAWINGS, name ?? '');
/* all values of the drawing that the post asks for */
export const values = (meta) => Object.fromEntries(DRAWINGS[meta.cover].fields.map((f) => [f.key, read(f, meta[`cover-${f.key}`])]));
/* only what differs from the drawing as it comes, as lines for the post */
export const lines = (name, v) => Object.fromEntries(DRAWINGS[name].fields.map((f) => [`cover-${f.key}`, write(f, v[f.key]), write(f, read(f, f.start))]).filter(([, now, start]) => now !== start).map(([key, now]) => [key, now]));
export const changed = (meta) => isDrawing(meta.cover) && Object.keys(lines(meta.cover, values(meta))).length > 0;
/* "live" gives the parts with a link their buttons. Small copies of a drawing go without, as they often stand inside a button */
export function drawing(name, v, live) { const d = new Draw(live); DRAWINGS[name].draw(d, v); return d.html(); }
export const describe = (name, v) => DRAWINGS[name].alt(v).replace(/\s+/g, ' ').replace(/([.?!”])\.$/, '$1');
export const art = (meta, live) => { const v = values(meta), html = drawing(meta.cover, v, live); return `<div class="art live" role="${html.includes('<a ') ? 'group' : 'img'}" aria-label="${escape(describe(meta.cover, v))}">${html}</div>`; };
export { ICONS, PALETTE, INK, light };
