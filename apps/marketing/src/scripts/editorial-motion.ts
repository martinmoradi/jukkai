import { initArtworkViewer } from './artwork-viewer';
import { initHeroSequence } from './hero-sequence';

/** Static content, contact links and image playback work without GSAP. */
export function initEditorialMotion() {
  const mapsLink =
    document.querySelector<HTMLAnchorElement>('[data-maps-link]');
  if (
    mapsLink?.dataset.appleMapsUrl &&
    /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)
  ) {
    mapsLink.href = mapsLink.dataset.appleMapsUrl;
  }
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  const homeHero = document.querySelector('[data-home-hero]');
  if (header && homeHero) {
    new IntersectionObserver(
      ([entry]) =>
        header.toggleAttribute('data-on-photo', entry.isIntersecting),
      { rootMargin: `-${header.offsetHeight}px 0px 0px` },
    ).observe(homeHero);
  }
  initArtworkViewer();
  initHeroSequence();
  if (
    !document.querySelector(
      '[data-projects], [data-artwork-hero], [data-art-sequence], [data-voyage-heading], [data-picture-parallax]',
    )
  )
    return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const initialHash = location.hash;
  const followInitialHash = () => {
    if (!initialHash || location.hash !== initialHash) return;
    document.getElementById(initialHash.slice(1))?.scrollIntoView({
      block: 'start',
      behavior: 'instant',
    });
  };
  let started = false;
  let initialPass = true;
  const start = () => {
    if (started || reduced.matches) return;
    const followHash = initialPass;
    started = true;
    void animateEditorial()
      .then(() => {
        if (followHash) followInitialHash();
      })
      .catch(() => {
        document
          .querySelectorAll('[data-motion]')
          .forEach((element) => element.removeAttribute('data-motion'));
        if (followHash) void document.fonts.ready.then(followInitialHash);
      });
  };
  reduced.addEventListener('change', start);
  start();
  if (reduced.matches) void document.fonts.ready.then(followInitialHash);
  initialPass = false;
}

async function animateEditorial() {
  const [{ gsap }, { ScrollTrigger }, { animatePictureParallax }] =
    await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
      import('./picture-parallax'),
    ]);
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  if (document.querySelector('[data-projects]')) {
    const [{ animateHome }] = await Promise.all([
      import('./home-motion'),
      document.fonts.ready,
    ]);
    animateHome(gsap);
  } else {
    const [
      { animateHero },
      { animateArtworkSequence },
      { animateVoyageHeadings },
    ] = await Promise.all([
      import('./hero-motion'),
      import('./artwork-sequence'),
      import('./voyage-heading'),
    ]);
    animateHero(gsap);
    await document.fonts.ready;
    animateArtworkSequence(gsap);
    animateVoyageHeadings(gsap);
  }
  animatePictureParallax(gsap);
  ScrollTrigger.refresh();
  // Native fragments may have landed before enhancement changed section heights.
  // Reconcile once after every stage is measured, never on a later resize.
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}
