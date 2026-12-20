import type { gsap as Gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { animateIntroduction } from './home-introduction';

function smoothHomeScroll(gsap: typeof Gsap) {
  let heldAt: number | undefined;
  const lenis = new Lenis({
    // Let a wheel gesture cover 90% of its distance in about half a second.
    lerp: 0.075,
    stopInertiaOnNavigate: true,
    virtualScroll: ({ event, deltaY }) => {
      if (document.documentElement.hasAttribute('data-page-transition'))
        return false;
      if (heldAt !== undefined && event.type === 'wheel' && !event.ctrlKey) {
        // Release immediately on reversal or navigation away from the invitation.
        if (deltaY < 0 || Math.abs(scrollY - heldAt) > 1) heldAt = undefined;
        else if (deltaY > 0) {
          event.preventDefault();
          return false;
        }
      }
      return true;
    },
  });
  // A slow film frame before the gesture shouldn't consume the start of the scroll.
  let time = 0;
  const tick = (_seconds: number, deltaMs: number) => {
    time += Math.min(deltaMs, 50);
    lenis.raf(time);
  };
  lenis.on('scroll', () => ScrollTrigger.update());
  gsap.ticker.add(tick);

  // Keep modified clicks, the skip link and header navigation native.
  const cue = document.querySelector<HTMLAnchorElement>(
    '[data-home-film] a[href="#about"]',
  )!;
  const introduction = document.getElementById('about')!;
  const descend = (event: MouseEvent) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    if (location.hash !== cue.hash) history.pushState(null, '', cue.hash);
    introduction.focus({ preventScroll: true });
    lenis.scrollTo(introduction, {
      duration: 1.1,
      easing: gsap.parseEase('power1.inOut'),
    });
  };
  const reset = () => lenis.reset();
  cue.addEventListener('click', descend);
  window.addEventListener('popstate', reset);
  return {
    hold(top: number) {
      // Stop the wheel glide without interrupting keyboard or anchor navigation.
      if (lenis.isScrolling !== 'smooth' || lenis.direction !== 1) return;
      heldAt = Math.ceil(top);
      lenis.scrollTo(heldAt, { immediate: true });
    },
    release() {
      heldAt = undefined;
    },
    destroy() {
      window.removeEventListener('popstate', reset);
      cue.removeEventListener('click', descend);
      gsap.ticker.remove(tick);
      lenis.destroy();
    },
  };
}

export function animateHome(gsap: typeof Gsap) {
  const track = document.querySelector<HTMLElement>('[data-projects]');
  if (!track) return;
  const media = gsap.matchMedia();
  const motion = '(prefers-reduced-motion: no-preference)';
  const scene = `(min-width: 800px) and (min-height: 540px) and ${motion}`;
  let scroll: ReturnType<typeof smoothHomeScroll> | undefined;
  // First, because its held stage changes the height of the page below.
  media.add(
    {
      narrow: `(max-width: 760px) and ${motion}`,
      wide: `(min-width: 761px) and ${motion}`,
    },
    () => animateIntroduction(gsap),
  );
  media.add(motion, () => {
    // Leaving the film: the room sinks behind the page and its title parts.
    gsap
      .timeline({
        scrollTrigger: {
          trigger: '[data-home-film]',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
        defaults: { ease: 'none', duration: 1 },
      })
      .to('[data-hero-film]', { yPercent: 22 }, 0)
      .to('[data-title-studio]', { xPercent: -14 }, 0)
      .to('[data-title-galerie]', { xPercent: 14 }, 0);
    const stroke = document.querySelector<SVGPathElement>('[data-stroke]')!;
    const paper = document.getElementById('pourquoi')!;
    const length = stroke.getTotalLength();
    gsap.fromTo(
      stroke,
      { strokeDasharray: length, strokeDashoffset: length },
      {
        strokeDashoffset: 0,
        delay: matchMedia(scene).matches ? 0 : 0.16,
        duration: 0.9,
        ease: 'power2.inOut',
        onComplete: () => scroll?.release(),
        scrollTrigger: {
          trigger: stroke,
          start: () => {
            if (!track.hasAttribute('data-scroll')) return 'top 88%';
            // Give the circle a head start during native touch momentum.
            if (!scroll) return 'top 80%';
            // Stop just before the paper enters, even on a fractional pixel.
            return (
              scrollY + paper.getBoundingClientRect().top - innerHeight - 1
            );
          },
          once: true,
          onEnter: ({ start }) => scroll?.hold(start),
        },
      },
    );
    document.querySelectorAll('#architecture :is(h2,h3)').forEach((heading) => {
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
  // A touchscreen can coexist with a trackpad. Lenis leaves touch pans native.
  const wheel = '((any-pointer: fine) or (not (any-pointer: coarse)))';
  media.add(`${scene} and ${wheel}`, () => {
    scroll = smoothHomeScroll(gsap);
    return () => {
      scroll?.destroy();
      scroll = undefined;
    };
  });
  media.add(scene, () => {
    track.dataset.scroll = '';
    const collage = track.querySelector<HTMLElement>('[data-collage]')!;
    const controls = track.querySelector<HTMLElement>('[data-controls]')!;
    const stage = track.querySelector<HTMLElement>('[data-stage]')!;
    const light = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      stage.style.setProperty('--light-x', `${event.clientX}px`);
      stage.style.setProperty(
        '--light-y',
        `${event.clientY - stage.getBoundingClientRect().top}px`,
      );
    };
    stage.addEventListener('pointermove', light);

    gsap
      .timeline({
        scrollTrigger: {
          // The invitation stays in normal flow when the carousel sticks.
          trigger: '[data-invitation]',
          // Match the CSS stage (100svh) even when tablet browser bars retract.
          start: () => `top ${stage.offsetHeight * 4}px`,
          end: () => `top ${stage.offsetHeight * 0.55}px`,
          scrub: true,
          onUpdate: ({ progress }) => {
            collage.inert = progress > 0.3;
            controls.inert = progress > 0.89;
          },
          invalidateOnRefresh: true,
        },
      })
      .to(track, { '--open': 1, duration: 1.5, ease: 'none' })
      .to(track, { '--travel-down': 1, duration: 3, ease: 'none' }, 0)
      .to(track, { '--exit': 1, duration: 1, ease: 'power1.inOut' }, 2.5);
    // A window resize can leave the triggers at the old carousel height.
    const sizes = new ResizeObserver(() => ScrollTrigger.refresh());
    sizes.observe(track);
    return () => {
      sizes.disconnect();
      stage.style.removeProperty('--light-x');
      stage.style.removeProperty('--light-y');
      stage.removeEventListener('pointermove', light);
      collage.inert = false;
      controls.inert = false;
      delete track.dataset.scroll;
    };
  });
}
