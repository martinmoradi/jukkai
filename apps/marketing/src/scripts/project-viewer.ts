/** Keep each full photograph a normal link when dialogs are unavailable. */
export function initProjectViewer() {
  const viewer = document.querySelector<HTMLDialogElement>('[data-viewer]');
  if (!viewer?.showModal) return;
  const photos = [
    ...document.querySelectorAll<HTMLAnchorElement>('[data-photo]'),
  ];
  const image = viewer.querySelector('img')!;
  const counter = viewer.querySelector('[data-counter]')!;
  const credit = viewer.querySelector('[data-credit]')!;
  let current = 0;
  let start: Touch | undefined;

  const show = (index: number) => {
    current = (index + photos.length) % photos.length;
    const link = photos[current];
    image.alt = link.querySelector('img')!.alt;
    image.src = link.href;
    counter.textContent = String(current + 1);
    credit.textContent = link.dataset.credit
      ? '© ' + link.dataset.credit
      : 'Archives du studio';
  };
  photos.forEach((photo, index) => {
    photo.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      show(index);
      viewer.showModal();
    });
  });
  viewer
    .querySelector('[data-next]')!
    .addEventListener('click', () => show(current + 1));
  viewer
    .querySelector('[data-previous]')!
    .addEventListener('click', () => show(current - 1));
  viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') show(current + 1);
    if (event.key === 'ArrowLeft') show(current - 1);
  });
  viewer.addEventListener(
    'touchstart',
    (event) => {
      start = event.touches.length === 1 ? event.touches[0] : undefined;
    },
    { passive: true },
  );
  viewer.addEventListener('touchend', (event) => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5))
      show(current + (dx < 0 ? 1 : -1));
    start = undefined;
  });
}
