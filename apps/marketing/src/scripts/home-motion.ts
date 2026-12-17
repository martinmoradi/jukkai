import type { gsap as Gsap } from 'gsap';

export function animateHome(gsap: typeof Gsap) {
  const track = document.querySelector<HTMLElement>('[data-projects]');
  if (!track) return;
  const media = gsap.matchMedia();
  media.add(
    '(min-width: 1024px) and (min-height: 600px) and (not (any-pointer: coarse)) and (prefers-reduced-motion: no-preference)',
    () => {
      track.dataset.scroll = '';
      gsap
        .timeline({
          scrollTrigger: {
            trigger: track,
            start: 'top top',
            end: 'bottom 60%',
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
        })
        .to(track, { '--open': 1, duration: 1.2, ease: 'power1.inOut' })
        .to(track, { '--exit': 1, duration: 0.78, ease: 'power1.inOut' }, 1.92);
      return () => {
        delete track.dataset.scroll;
      };
    },
  );
}
