import { initArtworkViewer } from './artwork-viewer';
import { initHeroSequence } from './hero-sequence';
import { initSectionLinks } from './section-links';
import { initSiteHeader } from './site-header';
import { createWheelScroll, wheelMotion } from './wheel-scroll';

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
  const followInitialHash = initSectionLinks();
  initSiteHeader();
  initArtworkViewer();
  initHeroSequence();
  const film = document.querySelector<HTMLElement>('[data-home-film]');
  if (film)
    void import('./home-film').then(({ initHomeFilm }) => initHomeFilm(film));
  if (
    !document.querySelector(
      '[data-projects], [data-artwork-hero], [data-art-sequence], [data-voyage-heading], [data-picture-parallax], [data-project-invitation]',
    )
  ) {
    // Pages without motion scenes need the clock, but no ScrollTrigger scenes.
    const eligible = matchMedia(wheelMotion);
    const start = () => {
      if (!eligible.matches) return;
      eligible.removeEventListener('change', start);
      void import('gsap').then(({ gsap }) => {
        gsap
          .matchMedia()
          .add(wheelMotion, () => createWheelScroll(gsap).destroy);
      });
    };
    eligible.addEventListener('change', start);
    start();
    void document.fonts.ready.then(followInitialHash);
    return;
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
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
        delete document.documentElement.dataset.letterIntro;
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
  const [
    { gsap },
    { ScrollTrigger },
    { animatePictureParallax },
    { animateVoyageHeadings },
    home,
    gallery,
    sequence,
    invitation,
  ] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
    import('./picture-parallax'),
    import('./voyage-heading'),
    document.querySelector('[data-projects]') && import('./home-motion'),
    document.querySelector('[data-artwork-hero]') && import('./hero-motion'),
    document.querySelector('[data-art-sequence]') &&
      import('./artwork-sequence'),
    document.querySelector('[data-project-invitation]') &&
      import('./project-invitation'),
  ]);
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  if (!home) {
    gsap
      .matchMedia()
      .add(
        wheelMotion,
        () => createWheelScroll(gsap, () => ScrollTrigger.update()).destroy,
      );
  }
  gallery?.animateHero(gsap);
  await document.fonts.ready;
  home?.animateHome(gsap);
  sequence?.animateArtworkSequence(gsap);
  invitation?.animateProjectInvitation(gsap);
  animateVoyageHeadings(gsap, gallery ? 1 : 4 / 3);
  animatePictureParallax(gsap);
  ScrollTrigger.refresh();
  // Native fragments may have landed before enhancement changed section heights.
  // Reconcile once after every stage is measured, never on a later resize.
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}
