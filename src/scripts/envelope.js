const hero = document.querySelector('.hero');
const scene = hero.querySelector('.hero-scene');
const envelope = hero.querySelector('.env-group');
const letter = hero.querySelector('.env-sheet');
const hint = hero.querySelector('.env-hint');
const target = hero.querySelector('#open-letter');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function smooth(progress, from, to) {
  const t = Math.max(0, Math.min(1, (progress - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

// A single reversible timeline. The outside flaps lift first, followed
// by the two short flaps. Keep the printed text attached to the paper.
const folds = [
  ['.env-left',   'Y', -1, 0,    .54, 1.02,  .13],
  ['.env-right',  'Y',  1, .045, .58,  .95, -.12],
  ['.env-top',    'X',  1, .10,  .64,  .98,  .15],
  ['.env-bottom', 'X', -1, .16,  .70,  .93, -.14],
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
let pending = false;
let last;
function draw() {
  pending = false;
  const progress = reduced.matches ? 1 : Math.max(0, Math.min(1, scrollY / distance));
  if (progress === last) return;
  last = progress;

  folds.forEach(fold => fold(progress));
  hint.style.opacity = 1 - smooth(progress, 0, .17);
  hint.style.visibility = progress >= .17 ? 'hidden' : 'visible';
  envelope.style.setProperty('--opened', smooth(progress, .06, .79));
  const lift = smooth(progress, .19, .76);
  letter.style.transform = `translateY(${(1 - lift) * 8}%) scale(${.956 + .044 * lift})`;
}

function measure() {
  hero.classList.toggle('can-fold', !reduced.matches);
  // The hint's link and scrolling must both finish on the same still frame.
  distance = Math.max(1, hero.offsetTop + target.offsetTop);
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
