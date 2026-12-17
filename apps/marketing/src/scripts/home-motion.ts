import type { gsap as Gsap } from 'gsap';

export function animateHome(gsap: typeof Gsap) {
  const track = document.querySelector<HTMLElement>('[data-projects]');
  if (!track) return;
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    document.querySelectorAll('main h2, main h3').forEach((heading) => {
      if (heading.getBoundingClientRect().top < innerHeight) return;
      gsap.from(heading, {
        y: '0.38em',
        opacity: 0,
        duration: 1.05,
        ease: 'power3.out',
        scrollTrigger: { trigger: heading, start: 'top 92%', once: true },
      });
    });
  });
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
      const walk = document.querySelector<HTMLElement>('[data-walk]')!;
      const hanging = walk.querySelector<HTMLElement>('[data-hanging]')!;
      walk.dataset.scroll = '';
      const travel = () => Math.max(0, hanging.offsetWidth - walk.clientWidth);
      const measure = () => walk.style.setProperty('--travel', `${travel()}px`);
      measure();
      gsap.to(hanging, {
        x: () => -travel(),
        ease: 'none',
        scrollTrigger: {
          trigger: walk,
          start: 'top top',
          end: 'bottom bottom',
          onRefreshInit: measure,
          invalidateOnRefresh: true,
          scrub: 0.45,
        },
      });

      return () => {
        walk.style.removeProperty('--travel');
        delete walk.dataset.scroll;
        delete track.dataset.scroll;
      };
    },
  );
}
