import type { gsap as Gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function animateProjectInvitation(gsap: typeof Gsap) {
  const section = document.querySelector<HTMLElement>(
    '[data-project-invitation]',
  );
  if (!section) return;
  const story = section.querySelector<HTMLElement>('[data-story]')!;
  const heading = story.querySelector('h2')!;
  const [opening, continuation, question] = heading.children;
  const answer = question.querySelector('em')!;
  const line = answer.querySelector('path')!;
  const index = document.querySelector('[aria-controls="realisations"]');

  gsap
    .matchMedia()
    .add(
      '(min-height: 540px) and (prefers-reduced-motion: no-preference)',
      () => {
        section.dataset.motion = '';
        const length = line.getTotalLength();
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: story,
            // Start while the heading approaches its sticky position.
            start: 'top 46%',
            end: () =>
              `bottom ${parseFloat(getComputedStyle(heading).top) + heading.offsetHeight}px`,
            scrub: true,
          },
          defaults: { ease: 'power2.out' },
        });
        timeline
          .from(opening, { yPercent: 58, scale: 1.08, duration: 0.36 }, 0)
          .from(
            continuation,
            { opacity: 0, yPercent: 60, duration: 0.35 },
            0.04,
          )
          .from(question, { opacity: 0, yPercent: 42, duration: 0.35 }, 0.33)
          .from(
            answer,
            { opacity: 0, x: '0.32em', rotation: 4, duration: 0.3 },
            0.46,
          )
          .fromTo(
            line,
            { strokeDasharray: length, strokeDashoffset: length },
            { strokeDashoffset: 0, duration: 0.28, ease: 'power1.inOut' },
            0.72,
          );

        // Switching from photos to the index changes the distance to the invitation.
        const refresh = () => ScrollTrigger.refresh();
        index?.addEventListener('change', refresh);
        return () => {
          index?.removeEventListener('change', refresh);
          delete section.dataset.motion;
        };
      },
    );
}
