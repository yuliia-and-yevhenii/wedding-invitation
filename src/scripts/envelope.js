const hero = document.querySelector('.hero');
const scene = hero.querySelector('.hero-scene');
const letter = hero.querySelector('.env-sheet');
const hint = hero.querySelector('.env-hint');
const target = hero.querySelector('#open-letter');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const desktop = matchMedia('(min-width: 768px)');

function smooth(progress, from, to) {
  const t = Math.max(0, Math.min(1, (progress - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

// A single reversible timeline. The outside flaps lift first, followed
// by the two short flaps. Keep the printed text attached to the paper.
const folds = [
  ['.env-left',   'Y', -1, 0,    .76, 1.02,  .13],
  ['.env-right',  'Y',  1, .06,  .82,  .95, -.12],
  ['.env-top',    'X',  1, .14,  .91,  .98,  .15],
  ['.env-bottom', 'X', -1, .22,  .99,  .93, -.14],
].map(([selector, axis, direction, start, end, light, change]) => {
  const panel = hero.querySelector(selector);
  return progress => {
    const turn = smooth(progress, start, end);
    panel.style.visibility = turn === 1 ? 'hidden' : 'visible';
    if (turn === 1) return;
    const lift = Math.sin(Math.PI * turn);
    panel.style.setProperty('--rotation', `rotate${axis}(${direction * 90 * turn}deg)`);
    panel.style.setProperty('--light', light + change * lift);
    panel.style.setProperty('--blur', `${1.8 + 2.6 * lift}cqw`);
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
  // On desktop the flowers follow the envelope. Finish centering both
  // as the header leaves, so they stay still while the flaps unfold.
  const centered = desktop.matches ? Math.min(1, offset / headerHeight) : smooth(progress, .08, 1);
  scene.style.setProperty('--opened', centered);
  const lift = smooth(progress, .25, 1);
  letter.style.transform = `translateY(${(1 - lift) * 8}%) scale(${.956 + .044 * lift})`;
}

function measure() {
  hero.classList.toggle('can-fold', !reduced.matches);
  // The hint's link and scrolling must both finish on the same still frame.
  headerHeight = Math.max(1, hero.offsetTop);
  distance = headerHeight + target.offsetTop;
  last = undefined;
  draw();
}

window.addEventListener('scroll', () => {
  if (pending || reduced.matches) return;
  pending = true;
  requestAnimationFrame(draw);
}, { passive: true });
window.addEventListener('pageshow', measure);
window.addEventListener('resize', measure);
reduced.addEventListener('change', measure);
new ResizeObserver(measure).observe(scene);
measure();
