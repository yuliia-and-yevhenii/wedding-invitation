const hero = document.querySelector('.hero');
const scene = hero.querySelector('.hero-scene');
const group = hero.querySelector('.env-group');
const target = hero.querySelector('#open-letter');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const desktop = matchMedia('(min-width: 768px)');
const touch = matchMedia('(pointer: coarse)');

// A single reversible motion for native scroll animations and older browsers.
function track(selector, start, end, frame) {
  return { element: hero.querySelector(selector), start, end, frame: t => frame(t * t * (3 - 2 * t)) };
}

function fold(selector, axis, start, end) {
  return track(selector, start, end, t => {
    const scale = t === 1 ? 0 : Math.cos(t * Math.PI / 2);
    return { transform: `scale${axis}(${scale})` };
  });
}

const paper = [
  fold('.env-left',   'X', 0,   .76),
  fold('.env-right',  'X', .06, .82),
  fold('.env-top',    'Y', .14, .91),
  fold('.env-bottom', 'Y', .22, .99),
  track('.env-hint', 0, .23, t => ({ opacity: 1 - t, visibility: t === 1 ? 'hidden' : 'visible' })),
  track('.env-sheet', .25, 1, t => ({
    transform: `translateY(${(1 - t) * 8}%) scale(${.956 + .044 * t})`,
  })),
];

let tracks = [];
let animations = [];
let width;
let distance;
let headerHeight;
let last;
let pending = false;

function draw() {
  pending = false;
  if (animations.length || reduced.matches || !distance) return;
  const offset = Math.max(0, scrollY);
  const progress = Math.min(1, offset / distance);
  if (progress === last) return;
  last = progress;
  for (const { element, start, end, frame } of tracks) {
    const t = Math.max(0, Math.min(1, (progress - start) / (end - start)));
    Object.assign(element.style, frame(t));
  }
  if (desktop.matches) {
    // Keep the flowers aligned with the envelope as the desktop header leaves.
    scene.style.setProperty('--opened', Math.min(1, offset / headerHeight));
  }
}

function onScroll() {
  if (pending || (last === 1 && scrollY >= distance)) return;
  pending = true;
  requestAnimationFrame(draw);
}

function cancelAnimations() {
  for (const animation of animations) animation.cancel();
  animations = [];
}

function nativeScroll() {
  if (!window.ScrollTimeline || !('rangeEnd' in Animation.prototype)) return false;
  try {
    const timeline = new ScrollTimeline({ source: document.scrollingElement, axis: 'block' });
    for (const { element, start, end, frame } of tracks) {
      // Sample the hinge curve once, then let the browser follow the swipe.
      const frames = Array.from({ length: 33 }, (_, i) => frame(i / 32));
      animations.push(element.animate(frames, {
        timeline, fill: 'both', rangeStart: `${start * distance}px`, rangeEnd: `${end * distance}px`,
      }));
    }
    return true;
  } catch {
    cancelAnimations();
    return false;
  }
}

function measure() {
  hero.classList.toggle('can-fold', !reduced.matches);
  // WebKit can run the module before the external CSS has arrived.
  if (!getComputedStyle(hero).getPropertyValue('--scene-height')) return;
  window.removeEventListener('scroll', onScroll);
  cancelAnimations();
  for (const { element } of tracks) {
    for (const property of ['transform', 'opacity', 'visibility']) element.style.removeProperty(property);
  }
  scene.style.removeProperty('--opened');
  width = document.documentElement.clientWidth;
  hero.style.removeProperty('--scene-height');
  if (touch.matches || !desktop.matches) {
    // Lock the height while Safari's toolbars expand and collapse.
    hero.style.setProperty('--scene-height', `${scene.getBoundingClientRect().height}px`);
  }
  headerHeight = Math.max(1, hero.offsetTop);
  distance = headerHeight + target.offsetTop;
  last = undefined;
  if (reduced.matches) return;

  tracks = [...paper];
  if (!desktop.matches) {
    // Read the closed position once. Updating inherited CSS variables on every
    // frame would invalidate the whole scene, including the static background.
    const closed = new DOMMatrixReadOnly(getComputedStyle(group).transform);
    tracks.push(track('.env-group', .08, 1, t => ({
      transform: `translateY(${closed.f * (1 - t) + headerHeight / 2 * t}px) scale(${closed.a * (1 - t) + t})`,
    })));
    if (nativeScroll()) return;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  draw();
}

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
