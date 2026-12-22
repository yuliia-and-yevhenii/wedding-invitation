const hero = document.querySelector('.hero');
const scene = hero.querySelector('.hero-scene');
const letter = hero.querySelector('.env-sheet');
const hint = hero.querySelector('.env-hint');
const target = hero.querySelector('#open-letter');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const desktop = matchMedia('(min-width: 768px)');
const touch = matchMedia('(pointer: coarse)');

function smooth(progress, from, to) {
  const t = Math.max(0, Math.min(1, (progress - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

// Project a quarter turn onto the paper plane. Only the hinged dimension
// changes. No 3D sorting, masks or live shadow filters on the moving flaps.
const folds = [
  ['.env-left',   'X', 0,   .76],
  ['.env-right',  'X', .06, .82],
  ['.env-top',    'Y', .14, .91],
  ['.env-bottom', 'Y', .22, .99],
].map(([selector, axis, start, end]) => {
  const panel = hero.querySelector(selector);
  return progress => {
    const turn = smooth(progress, start, end);
    const scale = turn === 1 ? 0 : Math.cos(turn * Math.PI / 2);
    panel.style.transform = `scale${axis}(${scale})`;
  };
});

let distance;
let headerHeight;
let pending = false;
let last;
function draw() {
  pending = false;
  const offset = Math.max(0, scrollY);
  const progress = reduced.matches ? 1 : Math.min(1, offset / distance);
  if (progress === last) return;
  last = progress;

  folds.forEach(fold => fold(progress));
  hint.style.opacity = 1 - smooth(progress, 0, .23);
  hint.style.visibility = progress >= .23 ? 'hidden' : 'visible';
  // Keep the desktop flowers aligned with the envelope as the header leaves.
  const centered = desktop.matches ? Math.min(1, offset / headerHeight) : smooth(progress, .08, 1);
  scene.style.setProperty('--opened', centered);
  const lift = smooth(progress, .25, 1);
  letter.style.transform = `translateY(${(1 - lift) * 8}%) scale(${.956 + .044 * lift})`;
}

let width;
function measure() {
  hero.classList.toggle('can-fold', !reduced.matches);
  // WebKit can run the module before the external CSS has arrived.
  if (!getComputedStyle(hero).getPropertyValue('--scene-height')) return;
  width = document.documentElement.clientWidth;
  hero.style.removeProperty('--scene-height');
  if (touch.matches || !desktop.matches) {
    // Safari can resize the viewport in either scroll direction as its bars
    // move. Keep the scene, envelope and scroll distance on one stable basis.
    hero.style.setProperty('--scene-height', `${scene.getBoundingClientRect().height}px`);
  }
  headerHeight = Math.max(1, hero.offsetTop);
  distance = headerHeight + target.offsetTop;
  last = undefined;
  draw();
}

window.addEventListener('scroll', () => {
  if (!distance || pending || reduced.matches || (last === 1 && scrollY >= distance)) return;
  pending = true;
  requestAnimationFrame(draw);
}, { passive: true });
window.addEventListener('resize', () => {
  if ((touch.matches || !desktop.matches) && width === document.documentElement.clientWidth) return;
  measure();
});
window.addEventListener('pageshow', event => {
  if (!distance) return measure();
  if (!event.persisted) return;
  if (width !== document.documentElement.clientWidth) measure();
  else draw();
});
reduced.addEventListener('change', measure);
measure();
if (!distance) {
  for (const sheet of document.querySelectorAll('link[rel="stylesheet"]')) {
    if (!sheet.sheet) sheet.addEventListener('load', measure, { once: true });
  }
}
