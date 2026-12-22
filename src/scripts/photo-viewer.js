const viewer = document.querySelector('.photo-viewer');
let prints = [];
const caption = viewer.querySelector('p');
const stage = viewer.querySelector('.viewer-stage');
let current = 0;

function show(index) {
  current = (index + prints.length) % prints.length;
  const print = prints[current];
  const thumb = print.querySelector('img');
  const photo = new Image();
  photo.alt = thumb.alt;
  photo.src = thumb.currentSrc || thumb.src;
  stage.replaceChildren(photo);
  const count = `${current + 1} / ${prints.length}`;
  caption.textContent = print.dataset.caption ? `${count} · ${print.dataset.caption}` : count;

  // Keep the thumbnail visible while the full picture downloads.
  const full = new Image();
  full.alt = photo.alt;
  full.onload = () => photo.replaceWith(full);
  full.src = print.href;
}

if (typeof viewer.showModal === 'function') {
  for (const album of document.querySelectorAll('[data-album]')) {
    const links = Array.from(album.querySelectorAll('a'));
    links.forEach((print, index) => {
      print.setAttribute('aria-haspopup', 'dialog');
      print.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        prints = links;
        viewer.setAttribute('aria-label', album.dataset.album);
        for (const button of viewer.querySelectorAll('[data-step]')) button.hidden = links.length < 2;
        show(index);
        viewer.showModal();
      });
    });
  }
  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer || event.target === stage) viewer.close();
  });
  for (const button of viewer.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => show(current + Number(button.dataset.step)));
  }
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });

  let start;
  stage.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  stage.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) show(current + (dx < 0 ? 1 : -1));
    start = null;
  });
}
