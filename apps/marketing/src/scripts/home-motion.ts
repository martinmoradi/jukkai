import type { gsap as Gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

function animateIntroduction(gsap: typeof Gsap) {
  // CSS pairs each image edge with its phrase, including the phone line breaks.
  gsap.fromTo(
    '#esprit [data-phrase]',
    { '--closed': 1 },
    {
      '--closed': 0,
      stagger: 0.21,
      duration: 0.6,
      ease: 'power1.inOut',
      scrollTrigger: {
        trigger: '#esprit',
        start: 'top 51%',
        end: 'top top',
        scrub: true,
      },
    },
  );

  const name = document.querySelector<HTMLElement>('[data-founder]')!;
  const portrait = document.querySelector<HTMLElement>('[data-portrait]')!;
  // The name settles across the top of the photograph. Start on Crystelle,
  // then widen the frame to include the works at her side.
  gsap
    .timeline({
      scrollTrigger: {
        trigger: name,
        start: 'top 89%',
        endTrigger: portrait,
        end: 'top 42%',
        scrub: true,
      },
      defaults: { ease: 'power1.inOut', duration: 1 },
    })
    .from(name.firstElementChild, { xPercent: 12 }, 0)
    .from(name.lastElementChild, { xPercent: -14 }, 0.14)
    .fromTo(
      portrait,
      { clipPath: 'inset(0% 54% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)' },
      0.6,
    )
    .from(
      portrait.querySelector('img'),
      { scale: 1.22, transformOrigin: '22% 8%' },
      0.6,
    );

  const belief = document.querySelector<HTMLElement>('[data-belief]')!;
  gsap.from(belief.children, {
    y: '0.28em',
    opacity: 0.46,
    stagger: 0.26,
    ease: 'power1.out',
    scrollTrigger: {
      trigger: belief,
      start: 'top 96%',
      end: 'bottom 75%',
      scrub: true,
    },
  });

  // Through the glass, then back out from the tiles around the island.
  for (const [frame, origin] of [
    ['[data-door]', '52% 38%'],
    ['[data-room]', '85% 98%'],
  ]) {
    gsap.from(`${frame} img`, {
      scale: 1.2,
      transformOrigin: origin,
      ease: 'none',
      scrollTrigger: {
        trigger: frame,
        start: 'top bottom',
        end: 'bottom 74%',
        scrub: true,
      },
    });
  }
}

function smoothHomeScroll(gsap: typeof Gsap) {
  const lenis = new Lenis({
    // Let a wheel gesture cover 90% of its distance in about half a second.
    lerp: 0.075,
    stopInertiaOnNavigate: true,
    virtualScroll: () =>
      !document.documentElement.hasAttribute('data-page-transition'),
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
    '[data-home-film] a[href="#esprit"]',
  )!;
  const introduction = document.getElementById('esprit')!;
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
  return () => {
    window.removeEventListener('popstate', reset);
    cue.removeEventListener('click', descend);
    gsap.ticker.remove(tick);
    lenis.destroy();
  };
}

export function animateHome(gsap: typeof Gsap) {
  const track = document.querySelector<HTMLElement>('[data-projects]');
  if (!track) return;
  const media = gsap.matchMedia();
  const wide =
    '((min-width: 1024px) and (min-height: 600px) and (not (any-pointer: coarse)))';
  const frames = document.querySelectorAll('[data-art-frame]');
  const motion = '(prefers-reduced-motion: no-preference)';
  media.add(motion, () => {
    animateIntroduction(gsap);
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
    const length = stroke.getTotalLength();
    gsap.fromTo(
      stroke,
      { strokeDasharray: length, strokeDashoffset: length },
      {
        strokeDashoffset: 0,
        duration: 0.9,
        delay: 0.36,
        ease: 'power2.inOut',
        scrollTrigger: { trigger: stroke, start: 'top 88%', once: true },
      },
    );
    document
      .querySelectorAll('#architecture :is(h2,h3), #galerie :is(h2,h3)')
      .forEach((heading) => {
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
  media.add(`(not ${wide}) and ${motion}`, () => {
    frames.forEach((frame) => {
      gsap.from(frame.querySelector('img'), {
        scale: 1.16,
        ease: 'none',
        scrollTrigger: {
          trigger: frame,
          start: 'top bottom',
          end: 'center center',
          scrub: 0.4,
        },
      });
    });
  });
  media.add(`${wide} and ${motion}`, () => {
    const stopSmoothScroll = smoothHomeScroll(gsap);
    track.dataset.scroll = '';
    const collage = track.querySelector<HTMLElement>('[data-collage]')!;
    const controls = track.querySelector<HTMLElement>('[data-controls]')!;
    const stage = track.querySelector<HTMLElement>('[data-stage]')!;
    const light = (event: PointerEvent) => {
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
          trigger: track,
          // The projects pass behind the navigation, so their stage fills the screen.
          start: 'top top',
          end: 'bottom 50%',
          // Lenis already eases the scroll position on wide screens.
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
    const walk = document.querySelector<HTMLElement>('[data-walk]')!;
    const hanging = walk.querySelector<HTMLElement>('[data-hanging]')!;
    const wall = hanging.parentElement!;
    walk.dataset.scroll = '';
    const travel = () => Math.max(0, hanging.offsetWidth - walk.clientWidth);
    const measure = () => walk.style.setProperty('--travel', `${travel()}px`);
    measure();
    const passage = gsap.to(hanging, {
      x: () => -travel(),
      ease: 'none',
      scrollTrigger: {
        trigger: walk,
        // The artworks hang below the navigation.
        start: () => `top ${getComputedStyle(wall).top}`,
        end: 'bottom bottom',
        onRefreshInit: measure,
        invalidateOnRefresh: true,
        scrub: true,
      },
    });

    frames.forEach((frame) => {
      gsap.from(frame.querySelector('img'), {
        scale: 1.18,
        xPercent: -8,
        ease: 'power2.out',
        scrollTrigger: {
          containerAnimation: passage,
          trigger: frame,
          start: 'left right',
          end: 'center center',
          scrub: true,
        },
      });
    });
    return () => {
      stopSmoothScroll();
      walk.style.removeProperty('--travel');
      delete walk.dataset.scroll;
      stage.removeEventListener('pointermove', light);
      collage.inert = false;
      controls.inert = false;
      delete track.dataset.scroll;
    };
  });
}
