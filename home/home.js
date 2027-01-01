// What moves on the home page: cards that slide in, the plane, the robot in the margin, and the clock at the end.
import { slideIn, tilt, takeOff, buddy } from '/blog/motion.js';

slideIn();
tilt();
buddy({ hire: 'https://www.upwork.com/freelancers/erluxman' });
const plane = document.querySelector('.plane');
if (plane) takeOff(plane.parentElement, plane);

// the phone menu closes once you pick something or press beside it
const menu = document.querySelector('.menu');
addEventListener('click', (event) => { if (menu?.open && !event.target.closest('.menu summary')) menu.open = false; });

// my time beside the contact, while I'm likely to be awake
const box = document.getElementById('ktmbox'), HERE = 'Asia/Kathmandu';
function tick() {
  const now = new Date(), hour = Number(now.toLocaleTimeString('en-GB', { hour: '2-digit', timeZone: HERE }));
  box.hidden = hour < 7 || hour > 22;
  document.getElementById('ktm').textContent = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', timeZone: HERE });
}
tick(); setInterval(tick, 20000);
