import type { gsap as Gsap } from 'gsap';

const all = <T extends Element = HTMLElement>(
  root: ParentNode,
  query: string,
) => [...root.querySelectorAll<T>(query)];

/**
 * The introduction is complete without this: every state set here is where an
 * element comes from, never where it rests. Call inside a gsap.matchMedia
 * context, which reverts the tweens; the returned function undoes the rest.
 */
export function animateIntroduction(gsap: typeof Gsap, narrow: boolean) {
  const root = document.querySelector<HTMLElement>('[data-introduction]');
  const conviction = document.querySelector<HTMLElement>('[data-conviction]');
  if (!root || !conviction) return;

  // The paper catches up with the studio's ground as the film leaves.
  gsap.fromTo(
    root.querySelector('[data-veil]'),
    { scaleY: 1 },
    {
      scaleY: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: root,
        start: 'top bottom',
        end: 'top 24%',
        scrub: true,
      },
    },
  );

  // Her two sentences, then the seal pressed across both sheets.
  const [studioSide, galerieSide] = all(root, '[data-side]');
  gsap
    .timeline({
      scrollTrigger: { trigger: root, start: 'top 56%', once: true },
      defaults: { ease: 'expo.out', duration: 1.5 },
    })
    .from(all(root, '[data-line]'), {
      yPercent: 128,
      stagger: { each: 0.1, from: 'start' },
    })
    .from(
      root.querySelector('[data-seal]'),
      { scale: 1.9, rotation: -16, duration: 0.42, ease: 'power3.in' },
      0.72,
    )
    .from(
      root.querySelector('[data-seal]'),
      { autoAlpha: 0, duration: 0.2, ease: 'none' },
      0.72,
    )
    .from(
      studioSide,
      { x: 28, autoAlpha: 0, duration: 1.1, ease: 'power3.out' },
      1.12,
    )
    .from(
      galerieSide,
      { x: -28, autoAlpha: 0, duration: 1.1, ease: 'power3.out' },
      1.12,
    );

  // The seam opens on her portrait, and her name comes out from under it.
  const founder = root.querySelector<HTMLElement>('[data-founder]')!;
  const portrait = founder.querySelector<HTMLElement>('[data-portrait]')!;
  const first = founder.querySelector('[data-first]');
  const last = founder.querySelector('[data-last]');
  const opening = gsap
    .timeline({
      scrollTrigger: {
        trigger: portrait,
        start: 'top 88%',
        end: narrow ? 'top 30%' : 'center 52%',
        scrub: true,
      },
      defaults: { ease: 'none', duration: 1 },
    })
    .fromTo(
      portrait,
      { clipPath: 'inset(0% 50% 0% 50%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut' },
      0,
    )
    .from(portrait.querySelector('img'), { scale: 1.32, duration: 1.5 }, 0);
  if (narrow)
    opening
      .from(first, { yPercent: 118, ease: 'power2.out', duration: 0.6 }, 0)
      .from(last, { yPercent: -118, ease: 'power2.out', duration: 0.6 }, 0.7);
  else
    opening
      // Wait for the photograph's edges: they are what the letters slip under.
      .from(first, { xPercent: 104, ease: 'power2.out', duration: 0.9 }, 0.92)
      .from(last, { xPercent: -104, ease: 'power2.out', duration: 0.9 }, 1.04);
  // Once open, she drifts a little slower than the page.
  gsap.fromTo(
    portrait.querySelector('img'),
    { yPercent: -3 },
    {
      yPercent: 3,
      ease: 'none',
      scrollTrigger: {
        trigger: portrait,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    },
  );
  all(founder, '[data-reveal]').forEach((text) => {
    gsap.from(text, {
      y: 26,
      autoAlpha: 0,
      duration: 1.2,
      ease: 'power3.out',
      scrollTrigger: { trigger: text, start: 'top 90%', once: true },
    });
  });

  // The two halves of the definition meet on the seam.
  const definition = root.querySelector<HTMLElement>('[data-definition]')!;
  gsap
    .timeline({
      scrollTrigger: {
        trigger: definition,
        start: 'top 92%',
        end: 'center 62%',
        scrub: true,
      },
      defaults: { ease: 'power2.out', duration: 1 },
    })
    .from(definition.firstElementChild, { xPercent: -14, autoAlpha: 0 }, 0)
    .from(definition.lastElementChild, { xPercent: 14, autoAlpha: 0 }, 0.12);

  const stopRhymes = animateRhymes(gsap, root);

  // Her rule, then the proof: the room, and a pencil around the answer.
  gsap.from(all(conviction, '[data-line]'), {
    yPercent: 128,
    duration: 1.5,
    stagger: 0.11,
    ease: 'expo.out',
    scrollTrigger: { trigger: conviction, start: 'top 62%', once: true },
  });
  const room = conviction.querySelector<HTMLElement>('[data-room]')!;
  gsap
    .timeline({
      scrollTrigger: {
        trigger: room,
        start: 'top 96%',
        end: 'top 34%',
        scrub: true,
      },
      defaults: { ease: 'none', duration: 1 },
    })
    .fromTo(
      room,
      { clipPath: 'inset(0% 0% 100% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power1.out' },
      0,
    )
    .from(room.querySelector('img'), { scale: 1.22, yPercent: -7 }, 0);
  const loop = conviction.querySelector<SVGPathElement>('[data-loop]')!;
  const length = loop.getTotalLength();
  gsap.fromTo(
    loop,
    { strokeDasharray: length, strokeDashoffset: length },
    {
      strokeDashoffset: 0,
      duration: 1.15,
      ease: 'power2.inOut',
      scrollTrigger: { trigger: room, start: 'bottom 88%', once: true },
    },
  );
  gsap.from(all(conviction, '[data-reveal]'), {
    y: 26,
    autoAlpha: 0,
    duration: 1.2,
    stagger: 0.32,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: conviction.querySelector('dl'),
      start: 'top 86%',
      once: true,
    },
  });

  return stopRhymes;
}

/**
 * Hold one stage while the pairs change. Interiors rise as the works come
 * down, so the two photographs always cross on the seam.
 */
function animateRhymes(gsap: typeof Gsap, root: HTMLElement) {
  const rhymes = root.querySelector<HTMLElement>('[data-rhymes]')!;
  const pairs = all(rhymes, '[data-pair]').map((pair) => ({
    frames: all(pair, '[data-frame]'),
    images: all(pair, '[data-frame] img'),
    captions: all(pair, '[data-caption]'),
    word: pair.querySelector('[data-word]'),
  }));
  rhymes.dataset.scroll = '';

  // The first pair opens out of the seam as the stage arrives.
  const [interior, artwork] = pairs[0].frames;
  gsap
    .timeline({
      scrollTrigger: {
        trigger: rhymes,
        start: 'top 76%',
        end: 'top top',
        scrub: true,
      },
      defaults: { ease: 'power2.inOut', duration: 1 },
    })
    .fromTo(
      interior,
      { clipPath: 'inset(0% 0% 0% 100%)' },
      { clipPath: 'inset(0% 0% 0% 0%)' },
      0,
    )
    .fromTo(
      artwork,
      { clipPath: 'inset(0% 100% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)' },
      0,
    )
    .from(pairs[0].images, { scale: 1.24, ease: 'power1.out' }, 0)
    .from(
      rhymes.querySelector('[data-same]'),
      { yPercent: 112, ease: 'power2.out', duration: 0.5 },
      0.5,
    )
    .from(
      pairs[0].word,
      { yPercent: 112, ease: 'power2.out', duration: 0.5 },
      0.58,
    )
    .from(pairs[0].captions, { autoAlpha: 0, duration: 0.4 }, 0.6);

  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: rhymes,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
    },
    defaults: { ease: 'power2.inOut', duration: 1 },
  });
  // Hold, change, hold: each pair rests for as long as it takes to arrive.
  const hold = 0.85;
  pairs.slice(1).forEach((next, index) => {
    const previous = pairs[index];
    const at = hold + index * (1 + hold);
    timeline
      .fromTo(
        next.frames[0],
        { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)' },
        at,
      )
      .fromTo(
        next.frames[1],
        { clipPath: 'inset(0% 0% 100% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)' },
        at,
      )
      .fromTo(next.images[0], { yPercent: 16 }, { yPercent: 0 }, at)
      .fromTo(next.images[1], { yPercent: -16 }, { yPercent: 0 }, at)
      .to(previous.images[0], { yPercent: -12 }, at)
      .to(previous.images[1], { yPercent: 12 }, at)
      .to(previous.word, { yPercent: -112, duration: 0.5 }, at)
      .fromTo(
        next.word,
        { yPercent: 112 },
        { yPercent: 0, duration: 0.5 },
        at + 0.42,
      )
      .to(previous.captions, { autoAlpha: 0, duration: 0.3 }, at + 0.1)
      .fromTo(
        next.captions,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.4 },
        at + 0.55,
      );
  });
  // Rest on the last pair until the stage lets go.
  timeline.to({}, { duration: hold * 0.7 });

  return () => delete rhymes.dataset.scroll;
}
