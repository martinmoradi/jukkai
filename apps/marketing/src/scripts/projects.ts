/** Keep the progress ring and slide changes on a single, pausable clock. */
function playback(track: HTMLElement, advance: () => void) {
  const ring = track.querySelector<SVGCircleElement>('[data-ring]');
  if (!ring?.animate || !window.IntersectionObserver) return;
  const toggle = track.querySelector<HTMLButtonElement>('[data-play]')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const rewindDuration = 450;
  const duration = 6000 + rewindDuration;
  const clock = ring.animate(
    [
      { strokeDashoffset: 1, offset: rewindDuration / duration },
      { strokeDashoffset: 0 },
    ],
    {
      duration,
      fill: 'both',
    },
  );
  clock.pause();
  let visible = false;
  let paused = false;
  let hover = false;
  const sync = () => {
    toggle.hidden = reduced.matches;
    toggle.toggleAttribute('data-paused', paused);
    toggle.setAttribute(
      'aria-label',
      paused ? 'Reprendre le défilement' : 'Suspendre le défilement',
    );
    const enabled =
      !reduced.matches &&
      !paused &&
      !document.documentElement.dataset.pageTransition;
    track
      .querySelector('[data-title]')!
      .setAttribute('aria-live', enabled ? 'off' : 'polite');
    if (enabled && visible && !hover && !document.hidden) clock.play();
    else clock.pause();
  };
  clock.onfinish = () => {
    if (!paused && !reduced.matches) advance();
  };
  toggle.addEventListener('click', () => {
    paused = !paused;
    sync();
  });
  track.addEventListener('focusin', (event) => {
    if (
      event.target instanceof Element &&
      event.target !== toggle &&
      event.target.matches(':focus-visible')
    ) {
      paused = true;
      sync();
    }
  });
  track
    .querySelectorAll<HTMLElement>('button:not([data-play]), [data-visit]')
    .forEach((control) => {
      control.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'mouse') return;
        hover = true;
        sync();
      });
      control.addEventListener('pointerleave', () => {
        hover = false;
        sync();
      });
    });
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.intersectionRatio >= 0.6;
      sync();
    },
    { threshold: 0.6 },
  ).observe(track.querySelector('[data-stage]')!);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('jukkai:transition-start', sync);
  document.addEventListener('jukkai:transition-end', sync);
  sync();
  return () => {
    const offset = getComputedStyle(ring).strokeDashoffset;
    (clock.effect as KeyframeEffect).setKeyframes([
      { strokeDashoffset: offset },
      { strokeDashoffset: 1, offset: rewindDuration / duration },
      { strokeDashoffset: 0 },
    ]);
    clock.currentTime = 0;
    sync();
  };
}

export function initProjects() {
  const element = document.querySelector<HTMLElement>('[data-projects]');
  if (!element) return;
  const track = element;
  const slides = [...track.querySelectorAll<HTMLElement>('[data-slide]')];
  const labels = track.querySelectorAll('[data-lettering]');
  const title = track.querySelector<HTMLElement>('[data-title]')!;
  const visit = track.querySelector<HTMLAnchorElement>('[data-visit]')!;
  const counter = track.querySelector<HTMLElement>('[data-count]')!;
  let current = 0;
  const rewind = playback(track, () => show(current + 1));
  function show(index: number) {
    const previous = current;
    current = (index + slides.length) % slides.length;
    track.dataset.direction = index < previous ? 'back' : 'forward';
    slides.forEach((slide, i) => {
      const leaving = previous === i && i !== current;
      slide.toggleAttribute('data-leaving', leaving);
      slide.toggleAttribute('data-active', i === current);
      slide.setAttribute('aria-hidden', String(i !== current));
      labels[i]?.toggleAttribute('data-leaving', leaving);
      labels[i]?.toggleAttribute('data-active', i === current);
    });
    const caption = slides[current].querySelector('figcaption a')!;
    title.textContent = caption.textContent.trim();
    visit.href = caption.getAttribute('href')!;
    visit.setAttribute('aria-label', `Voir le projet · ${title.textContent}`);
    counter.textContent = `${current + 1} / ${slides.length}`;
    rewind?.();
  }
  track.querySelectorAll<HTMLElement>('[data-pick]').forEach((tile) => {
    tile.addEventListener('click', () => show(Number(tile.dataset.pick)));
  });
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
