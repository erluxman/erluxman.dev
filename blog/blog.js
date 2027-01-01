// The little that a post does in the reader's browser: number keys that scroll, copy buttons on code, and motion.
import { slideIn, tilt, buddy } from './motion.js';

const calm = matchMedia('(prefers-reduced-motion:reduce)');
document.addEventListener('click', (event) => {
  const key = event.target.closest('[data-scroll]'), copy = event.target.closest('.copy');
  if (key) { event.preventDefault(); document.getElementById(key.dataset.scroll)?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); history.replaceState(null, '', `#${key.dataset.scroll}`); }
  if (copy) navigator.clipboard.writeText(copy.parentElement.querySelector('code').textContent).then(() => { copy.classList.add('done'); setTimeout(() => copy.classList.remove('done'), 1500); }, () => {});
});
slideIn();
tilt();
buddy({ hire: 'https://www.upwork.com/freelancers/erluxman' });
