const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');
const narrow = matchMedia('(max-width:767px)');
function setMenu(open) {
  menu.hidden = !narrow.matches;
  nav.hidden = narrow.matches && !open;
  menu.setAttribute('aria-expanded', String(open));
}
setMenu(false);
narrow.addEventListener('change', () => setMenu(false));
menu.onclick = () => setMenu(nav.hidden);
nav.onclick = () => setMenu(false);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && narrow.matches && !nav.hidden) {
    setMenu(false);
    menu.focus();
  }
});
const hero = document.querySelector('.hero');
if (hero) {
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const button = hero.querySelector('.motion');
  let paused = false;
  let visible = true;
  function syncMotion() {
    button.hidden = reduced.matches;
    button.textContent = paused ? '▷' : 'Ⅱ';
    button.setAttribute('aria-label', paused ? 'Play field motion' : 'Pause field motion');
    hero.classList.toggle('playing', visible && !document.hidden && !paused && !reduced.matches);
  }
  button.onclick = () => { paused = !paused; syncMotion(); };
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncMotion(); }).observe(hero);
  reduced.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  syncMotion();
}
