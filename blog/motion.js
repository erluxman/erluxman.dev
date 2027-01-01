// What moves on the page: cards that slide into place as you scroll, drawings that float and tilt, and the rubber buddy that follows the mouse.
// Buddy's keys: A goes to the top, S to the bottom, D opens the hiring page, Esc sends it away or calls it back.
const calm = matchMedia('(prefers-reduced-motion:reduce)');
// how far and how long things move stands in feel.css; times come out in milliseconds
const style = getComputedStyle(document.documentElement);
const feel = (name) => { const value = style.getPropertyValue(`--${name}`).trim(); return (parseFloat(value) || 0) * (/\ds$/.test(value) ? 1000 : 1); };

/* ---------- cards slide into place ---------- */
// a spring that overshoots once and settles, as a CSS easing
const points = Array.from({ length: 33 }, (_, n) => { const t = n / 32; return n === 32 ? 1 : +(1 - Math.exp(-6.2 * t) * Math.cos(8.6 * t)).toFixed(3); });
const spring = CSS.supports('transition-timing-function', `linear(${points.join()})`) ? `linear(${points.join()})` : 'cubic-bezier(.2,1.4,.4,1)';
const MOVES = '.R, .art';
let eye, rest;

function arrive(el, order) {
  el.classList.remove('wait');
  const box = el.getBoundingClientRect(), wide = innerWidth, middle = box.left + box.width / 2 - wide / 2;
  // side by side cards come from their own side, a card across the page comes from the left and the right in turn
  const side = Math.abs(middle) > box.width * 0.2 ? Math.sign(middle) : Number(el.dataset.side), far = feel('arrive-side') * Math.min(1, wide / 940), time = feel('arrive-time');
  el.animate([{ opacity: 0, translate: `${side * far}px ${feel('arrive-up')}px`, rotate: `${side * feel('arrive-turn')}deg`, scale: feel('arrive-size') }, { opacity: 1, offset: 0.25 }, { opacity: 1, translate: '0 0', rotate: '0deg', scale: '1' }], { duration: time, delay: order * 80, easing: spring, fill: 'backwards' });
  el.querySelectorAll('.bead').forEach((bead, n) => bead.animate([{ scale: '.3' }, { scale: '1' }], { duration: time * 0.74, delay: order * 80 + 180 + n * 40, easing: spring, fill: 'backwards' }));
  el.querySelectorAll('[data-count]').forEach(count);
}
/* numbers run up to their value: <b data-count>11,600+</b> */
function count(el) {
  const text = el.textContent, number = Number((text.match(/\d[\d,]*/) || [''])[0].replace(/,/g, '')), start = performance.now() + 250;
  if (!number) return;
  const tick = (now) => {
    const t = Math.max(0, Math.min(1, (now - start) / 1300)), value = Math.round(number * (1 - (1 - t) ** 3));
    el.textContent = t === 1 ? text : text.replace(/\d[\d,]*/, value.toLocaleString('en-US'));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
/* call it again after new cards are put in "root" */
export function slideIn(root = document) {
  if (calm.matches || !('IntersectionObserver' in window)) return;
  // a drawing out of sight rests, so a weak phone only moves what you see
  rest ??= new IntersectionObserver((seen) => seen.forEach((s) => s.target.classList.toggle('far', !s.isIntersecting)), { rootMargin: '80px' });
  root.querySelectorAll('.art').forEach((el) => rest.observe(el));
  eye ??= new IntersectionObserver((seen) => {
    seen.filter((s) => s.isIntersecting).forEach((s, n) => { eye.unobserve(s.target); arrive(s.target, Math.min(n, 5)); });
  }, { rootMargin: '0px 0px -7% 0px' });
  let n = 0;
  for (const el of root.querySelectorAll(MOVES)) {
    if (el.dataset.side || el.parentElement.closest(MOVES) || el.closest('header, .buddy, .lifts')) continue;
    el.dataset.side = n++ % 2 ? 1 : -1;
    const top = el.getBoundingClientRect().top;
    if (top < innerHeight * 0.93 && el.offsetParent) { el.querySelectorAll('[data-count]').forEach(count); continue; } // already on screen: leave it where it is
    el.classList.add('wait'); eye.observe(el);
  }
}

/* ---------- drawings and small cards tilt toward the mouse ---------- */
const TILTS = '.art, .tile, .photo, .step, .say, .rev, .key';
export function tilt() {
  if (calm.matches || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const most = feel('tilt');
  let held;
  const drop = () => { held?.style.removeProperty('transform'); held = null; };
  addEventListener('pointermove', (event) => {
    const el = event.pointerType === 'mouse' && !event.buttons ? event.target.closest?.(TILTS) : null;
    if (el !== held) { drop(); held = el; el?.classList.add('tilts'); }
    if (!el) return;
    const box = el.getBoundingClientRect(), x = (event.clientX - box.left) / box.width - 0.5, y = (event.clientY - box.top) / box.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-y * most).toFixed(2)}deg) rotateY(${(x * most).toFixed(2)}deg)`;
  }, { passive: true });
  addEventListener('pointerdown', drop, { passive: true });
  document.documentElement.addEventListener('mouseleave', drop);
}

/* ---------- a drawing that takes off: waits for its pictures and for someone to look, then flies again on each return ---------- */
export async function takeOff(scene, plane) {
  const still = () => plane.style.removeProperty('opacity');
  if (calm.matches || !('IntersectionObserver' in window)) return still();
  await Promise.race([Promise.allSettled([...scene.querySelectorAll('img')].map((img) => img.decode())), new Promise((done) => setTimeout(done, 8000))]);
  let inView = false, flew = false, hover;
  const fly = () => {
    if (flew || !inView || document.hidden) return;
    flew = true; still(); hover?.cancel();
    plane.animate([
      { transform: 'translate(-31%,46%) rotate(-38deg) scale(.4)', opacity: 0 }, { opacity: 1, offset: 0.08 },
      { transform: 'translate(-13%,15%) rotate(-16deg) scale(.8)', offset: 0.55 }, { transform: 'translate(2%,-3%) rotate(3deg) scale(1.03)', offset: 0.86 }, { transform: 'none' },
    ], { duration: 2200, delay: 350, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'backwards' }).finished.then(() => {
      const breath = feel('breath');
      hover = plane.animate([{ translate: '0 0', rotate: '0deg' }, { translate: `${breath * 0.67}px ${breath * -1.33}px`, rotate: `${breath * 0.18}deg` }], { duration: feel('breath-time') * 0.76, easing: 'ease-in-out', direction: 'alternate', iterations: Infinity });
    }, () => {});
  };
  new IntersectionObserver(([seen]) => { inView = seen.intersectionRatio >= 0.35; if (!seen.isIntersecting) { flew = false; hover?.pause(); } else hover?.play(); fly(); }, { threshold: [0, 0.35] }).observe(scene);
  document.addEventListener('visibilitychange', fly);
}

/* ---------- the buddy ---------- */
const MAIL = '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7.5 8 6 8-6"/>', UP = '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>', DOWN = '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>', OUT = '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>';
const svg = (path) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
const go = (top) => scrollTo({ top, behavior: calm.matches ? 'auto' : 'smooth' });
const bottom = () => document.documentElement.scrollHeight - innerHeight;
const typing = (el) => el?.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
const remember = (off) => { try { localStorage.setItem('buddy', off ? 'off' : 'on'); } catch { /* private window */ } };
const wasOff = () => { try { return localStorage.getItem('buddy') === 'off'; } catch { return false; } };

export function buddy({ hire }) {
  const root = document.documentElement, mouse = matchMedia('(hover:hover) and (pointer:fine)');
  const open = () => Object.assign(document.createElement('a'), { href: hire, target: '_blank', rel: 'noopener' }).click();

  // fingers have no pointer to follow, so they get two buttons that stay put
  const lifts = document.createElement('div'); lifts.className = 'lifts';
  lifts.innerHTML = `<button type="button" class="R white" aria-label="Go to the top">${svg(UP)}</button><button type="button" class="R orange" aria-label="Go to the bottom">${svg(DOWN)}</button><a class="R dark" href="/#contact" aria-label="Contact me">${svg(MAIL)}</a>`;
  lifts.children[0].onclick = () => go(0); lifts.children[1].onclick = () => go(bottom());

  const pet = document.createElement('div'); pet.className = 'buddy'; pet.setAttribute('aria-hidden', 'true');
  pet.innerHTML = `<div class="buddy-body"><i class="buddy-tip up"></i><i class="buddy-tip down"></i><div class="R orange buddy-head"><i class="buddy-eye"><b></b></i><i class="buddy-eye"><b></b></i></div></div>
<div class="buddy-keys"><span class="R white" data-k="a" title="To the top"><b>A</b>${svg(UP)}<em>Top</em></span><span class="R white" data-k="s" title="To the bottom"><b>S</b>${svg(DOWN)}<em>Bottom</em></span><span class="R dark" data-k="d" title="Hire me on Upwork"><b>D</b>${svg(OUT)}<em>Hire me</em></span></div>`;
  document.body.append(pet, lifts);
  const keys = Object.fromEntries([...pet.querySelectorAll('[data-k]')].map((el) => [el.dataset.k, el]));

  // it lives in the empty margin right of the content, and only its height follows the mouse
  const follow = Math.min(1, feel('follow') || 0.1);
  let off = wasOff(), room = 0, x = 0, y = innerHeight * 0.45, toY = y, vy = 0, mouseX = 0, mouseY = y, moved = false, lookX = -0.6, lookY = 0, pull = 0, frame = 0, last = scrollY;
  const wake = () => { frame ||= requestAnimationFrame(step); };
  const show = () => { const on = !off && mouse.matches; root.classList.toggle('buddy-on', on); pet.classList.toggle('here', on && room >= 78); };
  const ends = () => { keys.a.classList.toggle('there', scrollY < 8); keys.s.classList.toggle('there', scrollY > bottom() - 8); lifts.classList.toggle('here', scrollY > innerHeight * 0.8); };
  const inside = (at) => { const half = pet.offsetHeight / 2 + 16; return Math.max(half, Math.min(innerHeight - half, at)); };
  function measure() {
    const wrap = document.querySelector('.wrap'), box = wrap?.getBoundingClientRect();
    room = box ? root.clientWidth - box.right + parseFloat(getComputedStyle(wrap).paddingRight) : 0;
    pet.classList.toggle('slim', room < 150); // a narrow margin: the keys go without their words
    x = root.clientWidth - room / 2; toY = inside(toY); pet.style.setProperty('--x', `${x.toFixed(1)}px`);
    show(); ends(); wake();
  }

  function step() {
    frame = 0;
    const still = calm.matches, before = y, clamp = (n, most) => Math.max(-most, Math.min(most, n));
    y += (toY - y) * (still ? 1 : follow); vy = still ? 0 : y - before; pull *= 0.86;
    // it looks at the mouse, and up or down while the page scrolls
    const aimX = moved ? clamp((mouseX - x) / 260, 1) * (1 - Math.abs(pull)) : -0.6, aimY = pull || clamp((mouseY - y) / 160, 1), lean = still ? 0 : pull;
    lookX += (aimX - lookX) * 0.2; lookY += (aimY - lookY) * 0.2;
    const s = pet.style;
    s.setProperty('--y', `${y.toFixed(1)}px`); s.setProperty('--lx', lookX.toFixed(3)); s.setProperty('--ly', lookY.toFixed(3));
    s.setProperty('--sx', (1 - Math.abs(lean) * 0.16).toFixed(3)); s.setProperty('--sy', (1 + Math.abs(lean) * 0.24).toFixed(3)); s.setProperty('--turn', `${clamp(vy * 0.6, 8).toFixed(1)}deg`);
    pet.classList.toggle('goes-up', pull < -0.12); pet.classList.toggle('goes-down', pull > 0.12);
    if (Math.abs(toY - y) > 0.3 || Math.abs(pull) > 0.02 || Math.abs(aimX - lookX) + Math.abs(aimY - lookY) > 0.02) wake();
  }
  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || off) return;
    mouseX = event.clientX; mouseY = event.clientY; moved = true;
    // in its own margin it stands still, so its keys can be pressed and it never runs after the pointer
    if (mouseX < root.clientWidth - room) toY = inside(mouseY);
    wake();
  }, { passive: true });
  addEventListener('scroll', () => {
    const by = scrollY - last; last = scrollY; ends();
    if (off) return;
    pull = Math.max(-1, Math.min(1, pull + by / 90)); wake();
  }, { passive: true });
  addEventListener('resize', measure);
  mouse.addEventListener('change', show);

  const press = (key) => {
    keys[key].classList.add('down'); setTimeout(() => keys[key].classList.remove('down'), 260);
    if (key === 'a') { pull = -1; go(0); }
    if (key === 's') { pull = 1; go(bottom()); }
    if (key === 'd') { pet.classList.add('glad'); setTimeout(() => pet.classList.remove('glad'), 700); open(); }
    wake();
  };
  for (const key in keys) keys[key].addEventListener('click', () => press(key));
  addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.repeat || event.isComposing || typing(event.target)) return;
    const key = event.key.toLowerCase();
    if (key === 'escape') { off = !off; remember(off); show(); return; }
    if (!off && keys[key]) press(key);
  });
  measure(); document.fonts?.ready.then(measure);
}
