
(() => {
  const root = document.querySelector('.hero');
  const scene = root.querySelector('.hero-scene');
  const [topFold, bottomFold, right, left] = root.querySelectorAll('.env-tip,.env-wing');
  const letter = root.querySelector('.env-sheet');
  const text = root.querySelectorAll('.env-invitation > *');
  const hint = root.querySelector('.env-hint');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.max(0,Math.min(n,1));
  function smooth(p,a,b) {
    const t = clamp((p-a)/(b-a));
    return t*t*(3-2*t);
  }
  function fold(panel, angle, axis, mirrored, light, spread) {
    const s = Math.sin(angle*Math.PI/180);
    const isSide = axis === 'Y';
    const mirror = isSide ? 'scaleX(-1) translateX(100%)' : 'scaleY(-1) translateY(100%)';
    panel.style.transform = 'perspective(385cqh) rotate'+axis+'('+angle+'deg) '+(mirrored?mirror:'');
    panel.style.filter = 'brightness('+light+') drop-shadow(.14cqw .25cqw .26cqw #211c0fc2) drop-shadow('
      +(isSide?1:-.3)+'cqw '+(isSide?.8:1.1)+'cqw '+(spread+Math.abs(s)*5.5)+'cqw #19170ac4)';
    panel.style.visibility = Math.abs(angle)>=90 ? 'hidden':'visible';
  }
  let requested = false;
  let lastProgress;
  function configure() {
    root.classList.toggle('can-fold', !reduced.matches);
    lastProgress = undefined;
    draw();
  }
  function draw() {
    requested = false;
    // Keep the letter in view briefly before the next section starts to scroll.
    const distance = root.offsetTop + (root.offsetHeight - scene.offsetHeight) * .81;
    const offset = window.scrollY;
    const raw = clamp(offset / Math.max(1, distance));
    const p = reduced.matches ? 1 : 1 - Math.pow(1 - raw, 1.16);
    if (p === lastProgress) return;
    lastProgress = p;
    const a = 1-Math.pow(1-clamp(p/.61),1.18);
    const b = 1-Math.pow(1-clamp((p-.062)/.565),1.15);
    const c = 1-Math.pow(1-clamp((p-.18)/.69),1.15);
    const d = 1-Math.pow(1-clamp((p-.2)/.687),1.15);
    fold(left,-96*a,'Y',false,1.03+.19*Math.sin(a*Math.PI),2.7);
    fold(right,96*b,'Y',true,.93-.23*Math.sin(b*Math.PI),2.3);
    fold(topFold,96*c,'X',false,.97+.29*Math.sin(Math.PI*c),2.5);
    fold(bottomFold,-96*d,'X',true,.9-.22*Math.sin(Math.PI*d),2.2);
    hint.style.opacity = 1 - smooth(p, 0, .16);
    hint.style.visibility = p >= .16 ? 'hidden' : 'visible';
    const reveal = smooth(p,.5,.96);
    letter.style.transform = 'translateY('+(1-reveal)*1.4+'%) scale('+(0.963+reveal*.037)+')';
    letter.style.opacity = smooth(p,.025,.17);
    text.forEach((node,i) => node.style.opacity = smooth(p,.48+.033*i,.82+.033*i));
  }
  function update() {
    if(!requested) {requested = true;requestAnimationFrame(draw)}
  }
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  window.addEventListener('pageshow',update);
  reduced.addEventListener('change',configure);
  new ResizeObserver(update).observe(scene);
  configure();
})();
