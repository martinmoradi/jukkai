/** Keep every project and credit in the document until controls can take over. */
export function initProjects() {
  const track = document.querySelector<HTMLElement>('[data-projects]');
  if (!track) return;
  const slides = [...track.querySelectorAll<HTMLElement>('[data-slide]')];
  const title = track.querySelector<HTMLElement>('[data-title]')!;
  const counter = track.querySelector<HTMLElement>('[data-count]')!;
  let current = 0;
  function show(index: number) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.toggleAttribute('data-active', i === current);
      slide.setAttribute('aria-hidden', String(i !== current));
    });
    const caption = slides[current].querySelector('figcaption')!;
    title.replaceChildren(
      ...Array.from(caption.childNodes, (node) => node.cloneNode(true)),
    );
    counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  }
  track
    .querySelector('[data-prev]')!
    .addEventListener('click', () => show(current - 1));
  track
    .querySelector('[data-next]')!
    .addEventListener('click', () => show(current + 1));
  track.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  let origin: Touch | undefined;
  track.addEventListener(
    'touchstart',
    (event) => {
      origin = event.touches.length === 1 ? event.touches[0] : undefined;
    },
    { passive: true },
  );
  track.addEventListener('touchend', (event) => {
    if (!origin) return;
    const dx = event.changedTouches[0].clientX - origin.clientX;
    const dy = event.changedTouches[0].clientY - origin.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5))
      show(current + (dx < 0 ? 1 : -1));
    origin = undefined;
  });
  show(0);
  track.dataset.ready = '';
}
