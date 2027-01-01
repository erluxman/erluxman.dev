// What moves on the home page: cards that slide in, the plane, the buddy by the mouse, and the two clocks at the end.
import { slideIn, tilt, takeOff, buddy } from '/blog/motion.js';

slideIn();
tilt();
buddy({ hire: 'https://www.upwork.com/freelancers/erluxman' });
const plane = document.querySelector('.plane');
takeOff(plane.parentElement, plane);

const at = (id) => document.getElementById(id), HERE = 'Asia/Kathmandu', yours = Intl.DateTimeFormat().resolvedOptions().timeZone;
const clock = (timeZone) => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', timeZone });
const same = (a, b) => { const on = (timeZone) => new Date().toLocaleString('en-US', { timeZone }); return on(a) === on(b); };
function tick() {
  at('ktm').textContent = clock(HERE);
  if (!yours || same(yours, HERE)) return;
  at('you').textContent = clock(yours); at('youbox').hidden = false;
}
tick(); setInterval(tick, 20000);
