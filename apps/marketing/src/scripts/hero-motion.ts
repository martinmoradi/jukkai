import type { gsap as Gsap } from 'gsap';

export function animateHero(gsap: typeof Gsap) {
  const hero = document.querySelector<HTMLElement>('[data-artwork-hero]');
  if (!hero) return;
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    hero.dataset.motion = 'ready';
    hero.dataset.animated = 'true';
    gsap
      .timeline({
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.5,
        },
      })
      .to(
        hero.querySelector('[data-film-title]'),
        { autoAlpha: 0, duration: 0.38, ease: 'power1.inOut' },
        0,
      )
      .to(
        hero.querySelectorAll('[data-film-cue], [data-film-note]'),
        { autoAlpha: 0, duration: 0.18 },
        0,
      )
      // Keep crop, radius and camera on the same curve as the window opens.
      .to(
        hero.querySelector('[data-film-window]'),
        { '--framed': 0, duration: 1, ease: 'power1.inOut' },
        0,
      );
    return () => {
      hero.removeAttribute('data-motion');
    };
  });
}
