import type { gsap as Gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const all = <T extends Element = HTMLElement>(
  root: ParentNode,
  query: string,
) => [...root.querySelectorAll<T>(query)];

/**
 * A path in a stretched drawing keeps a constant stroke, so its dashes are
 * measured on screen. Returns 0 for a path that is not displayed.
 */
function lengthOnScreen(path: SVGPathElement) {
  const drawing = path.ownerSVGElement!;
  const { width, height } = drawing.getBoundingClientRect();
  const box = drawing.viewBox.baseVal;
  const total = path.getTotalLength();
  const steps = 120;
  let length = 0;
  let from = path.getPointAtLength(0);
  for (let step = 1; step <= steps; step++) {
    const to = path.getPointAtLength((total * step) / steps);
    length += Math.hypot(
      ((to.x - from.x) * width) / box.width,
      ((to.y - from.y) * height) / box.height,
    );
    from = to;
  }
  // A little long, so the far end is never left undrawn.
  return length * 1.02;
}

/**
 * The introduction is complete without this: every state set here is where an
 * element comes from, never where it rests. Call inside a gsap.matchMedia
 * context, which reverts the tweens; the returned function undoes the rest.
 */
export function animateIntroduction(gsap: typeof Gsap) {
  const root = document.querySelector<HTMLElement>('[data-introduction]');
  const seam = document.querySelector<HTMLElement>('[data-seam]');
  if (!root || !seam) return;

  // The thread is drawn from under the hero's arrow to the stamp, the stamp
  // lands on it, then the thread runs on to the portrait while the sentence
  // arrives a word at a time and the photographs open between the words.
  const cuts = all(root, '[data-cut]');
  const timeline = gsap
    .timeline({
      scrollTrigger: { trigger: root, start: 'top 94%', once: true },
    })
    .from(
      root.querySelector('[data-seal]'),
      { scale: 1.6, duration: 0.36, ease: 'power3.in' },
      0.55,
    )
    .from(
      root.querySelector('[data-seal]'),
      { autoAlpha: 0, duration: 0.2, ease: 'none' },
      0.55,
    );
  let at = 0;
  for (const path of all<SVGPathElement>(root, '[data-thread]')) {
    const length = lengthOnScreen(path);
    if (!length) continue;
    const duration = at ? 2.6 : 0.9;
    timeline.fromTo(
      path,
      { strokeDasharray: length, strokeDashoffset: length },
      {
        strokeDashoffset: 0,
        duration,
        ease: at ? 'power2.out' : 'power2.in',
        clearProps: 'strokeDasharray,strokeDashoffset',
      },
      at,
    );
    at += duration;
  }
  timeline
    .from(
      all(root, '[data-word]'),
      { yPercent: 128, duration: 1.3, ease: 'expo.out', stagger: 0.03 },
      0.5,
    )
    .fromTo(
      cuts,
      { clipPath: 'inset(0% 50% 0% 50%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.2,
        ease: 'power3.inOut',
        stagger: 0.16,
      },
      0.85,
    )
    .from(
      cuts.map((cut) => cut.querySelector('img')),
      { scale: 1.6, duration: 1.8, ease: 'power3.out', stagger: 0.16 },
      0.85,
    );

  // Her name settles, and her portrait is uncovered from the top.
  const founder = root.querySelector<HTMLElement>('[data-founder]')!;
  const portrait = founder.querySelector<HTMLElement>('[data-portrait]')!;
  const image = portrait.querySelector('img');
  gsap
    .timeline({
      scrollTrigger: { trigger: founder, start: 'top 90%', once: true },
    })
    .from(all(founder, '[data-name]'), {
      y: 44,
      autoAlpha: 0,
      duration: 1.5,
      ease: 'power3.out',
      stagger: 0.14,
    })
    .fromTo(
      portrait,
      { clipPath: 'inset(0% 0% 100% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'power3.inOut' },
      0.2,
    )
    .from(image, { scale: 1.18, duration: 2.1, ease: 'power3.out' }, 0.2);
  // Once uncovered, she drifts a little slower than the page.
  gsap.fromTo(
    image,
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
  all(root, '[data-reveal]').forEach((text) => {
    gsap.from(text, {
      y: 26,
      autoAlpha: 0,
      duration: 1.2,
      ease: 'power3.out',
      scrollTrigger: { trigger: text, start: 'top 90%', once: true },
    });
  });

  // Each conviction is ruled, then written.
  all(root, '[data-belief]').forEach((belief) => {
    gsap
      .timeline({
        scrollTrigger: { trigger: belief, start: 'top 88%', once: true },
      })
      .fromTo(
        belief,
        { '--drawn': 0 },
        { '--drawn': 1, duration: 1.5, ease: 'power3.inOut' },
        0,
      )
      .from(
        belief.querySelector('[data-quote]'),
        { yPercent: 112, duration: 1.4, ease: 'expo.out' },
        0.12,
      )
      .from(
        [belief.firstElementChild, belief.querySelector('[data-note]')],
        {
          y: 16,
          autoAlpha: 0,
          duration: 1.1,
          stagger: 0.14,
          ease: 'power3.out',
        },
        0.4,
      );
  });

  return animateSeam(gsap, seam);
}

/** How far the falling numeral leans, in degrees. */
const LEAN = -9;

/**
 * Where the left stroke of a zero is thickest, read from the glyph itself so
 * a fallback face still lands in its ink. `x` is a share of the advance
 * width; `y` and `width` are in ems, `y` measured up from the baseline.
 */
function zeroStroke(weight: string, family: string) {
  const fallback = { x: 0.2, y: 0.34, width: 0.15 };
  const size = 240;
  const font = `${weight} ${size}px ${family}`;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return fallback;
  context.font = font;
  const metrics = context.measureText('0');
  const ascent = metrics.actualBoundingBoxAscent;
  const baseline = Math.ceil(ascent) + 2;
  canvas.width = Math.ceil(metrics.width);
  canvas.height = baseline + 2;
  if (!canvas.width) return fallback;
  // Resizing a canvas resets its state.
  context.font = font;
  context.fillText('0', 0, baseline);
  const row = Math.round(baseline - ascent / 2);
  const { data } = context.getImageData(0, row, canvas.width, 1);
  let start = -1;
  let end = -1;
  for (let x = 0; x < canvas.width && end < 0; x += 1) {
    const solid = data[x * 4 + 3] > 128;
    if (solid && start < 0) start = x;
    else if (!solid && start >= 0) end = x;
  }
  if (start < 0 || end < 0) return fallback;
  return {
    x: (start + end) / 2 / metrics.width,
    y: ascent / 2 / size,
    width: (end - start) / size,
  };
}

/**
 * Hold one stage while the pairs change. Interiors rise as the works come
 * down, so the two photographs always cross on the seam. The seam then
 * closes on thirty years of practice, and the page falls into the zero's
 * stroke: the ink it lands in is the studio's ground, and the studio itself
 * is already in place beneath it.
 */
function animateSeam(gsap: typeof Gsap, seam: HTMLElement) {
  const stage = seam.querySelector<HTMLElement>('[data-stage]')!;
  const page = seam.querySelector<HTMLElement>('[data-page]')!;
  const years = seam.querySelector<HTMLElement>('[data-years]')!;
  const count = years.querySelector<HTMLElement>('[data-count]')!;
  const zero = count.querySelector<HTMLElement>('[data-zero]')!;
  const baseline = count.querySelector<HTMLElement>('[data-baseline]')!;
  const legend = all(years, '[data-unit], [data-since]');
  const pairs = all(seam, '[data-pair]').map((pair) => ({
    frames: all(pair, '[data-frame]'),
    images: all(pair, '[data-frame] img'),
    captions: all(pair, '[data-caption]'),
    word: pair.querySelector('[data-word]'),
  }));
  const same = seam.querySelector('[data-same]');
  seam.dataset.scroll = '';

  // The studio's sheet unfolds from the seam as the first pair opens out of it.
  const [interior, artwork] = pairs[0].frames;
  gsap
    .timeline({
      scrollTrigger: {
        trigger: seam,
        start: 'top 80%',
        end: 'top top',
        scrub: true,
      },
      defaults: { ease: 'power2.inOut', duration: 1 },
    })
    .fromTo(
      page,
      { scaleX: 0 },
      { scaleX: 1, duration: 0.55, ease: 'power2.out' },
      0,
    )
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
    .from(same, { yPercent: 112, ease: 'power2.out', duration: 0.5 }, 0.5)
    .from(
      pairs[0].word,
      { yPercent: 112, ease: 'power2.out', duration: 0.5 },
      0.58,
    )
    .from(pairs[0].captions, { autoAlpha: 0, duration: 0.4 }, 0.6);

  // The point the page falls into, and how far it must fall to see only ink.
  const fall = { x: 0, y: 0, scale: 30 };
  const measure = () => {
    const { fontWeight, fontFamily, fontSize } = getComputedStyle(count);
    const size = parseFloat(fontSize);
    const stroke = zeroStroke(fontWeight, fontFamily);
    // Offsets ignore transforms, so this holds wherever the scroll stands.
    const originX = zero.offsetLeft + stroke.x * zero.offsetWidth;
    const originY = baseline.offsetTop - stroke.y * size;
    const lean = (Math.abs(LEAN) * Math.PI) / 180;
    const reach =
      stage.clientWidth * Math.cos(lean) + stage.clientHeight * Math.sin(lean);
    fall.x = stage.clientWidth / 2 - (count.offsetLeft + originX);
    fall.y = stage.clientHeight / 2 - (count.offsetTop + originY);
    fall.scale = Math.min(64, (1.4 * reach) / (stroke.width * size));
    gsap.set(count, { transformOrigin: `${originX}px ${originY}px` });
  };
  measure();

  // Hold, change, hold: each pair rests a moment before the next one crosses.
  // Then the seam closes, the thirty years enter, and the page dives.
  const hold = 0.4;
  const close = hold + (pairs.length - 1) * (1 + hold) + 0.1;
  const enter = close + 1;
  const dive = enter + 1.25;
  const depth = 1.7;

  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: seam,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
      onRefreshInit: measure,
      // The header follows the ground as it changes under the navigation.
      onUpdate: ({ progress }) => {
        const time = progress * timeline.duration();
        const tone =
          time < close + 0.5 ? 'split' : time < dive + 1.42 ? 'light' : 'dark';
        if (seam.dataset.headerTone !== tone) seam.dataset.headerTone = tone;
      },
    },
    defaults: { ease: 'power2.inOut', duration: 1 },
  });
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
      // Covered now, and it must not show again when the seam closes.
      .set(previous.frames, { autoAlpha: 0 }, at + 1)
      .fromTo(
        next.captions,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.4 },
        at + 0.55,
      );
  });

  // The last pair folds back into the seam, and the studio's sheet with it.
  const final = pairs.at(-1)!;
  timeline
    .to(final.frames[0], { clipPath: 'inset(0% 0% 0% 100%)' }, close)
    .to(final.frames[1], { clipPath: 'inset(0% 100% 0% 0%)' }, close)
    .to([same, final.word], { yPercent: 112, duration: 0.5 }, close)
    .to(final.captions, { autoAlpha: 0, duration: 0.3 }, close)
    .to(page, { scaleX: 0, duration: 0.8 }, close + 0.2);

  // Thirty years, on a clean sheet.
  timeline
    .set(years, { visibility: 'visible' }, enter)
    .from(
      years.querySelector('[data-digits]'),
      { yPercent: 104, duration: 0.8, ease: 'power3.out' },
      enter,
    )
    .from(
      legend,
      { autoAlpha: 0, y: 18, duration: 0.5, stagger: 0.1, ease: 'power2.out' },
      enter + 0.35,
    );

  // Then into the zero's stroke, until its ink is all there is.
  timeline
    .set(years.querySelector('[data-window]'), { overflow: 'visible' }, dive)
    .to(legend, { autoAlpha: 0, duration: 0.25, ease: 'none' }, dive)
    .to(
      count,
      {
        x: () => fall.x,
        y: () => fall.y,
        duration: depth * 0.7,
        ease: 'power2.inOut',
      },
      dive,
    )
    .to(
      count,
      {
        scale: () => fall.scale,
        rotation: LEAN,
        duration: depth,
        ease: 'power3.in',
      },
      dive,
    )
    // Whatever the face or the screen, the fall ends in solid ink.
    .fromTo(
      seam.querySelector('[data-ink]'),
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.2, ease: 'none' },
      dive + depth - 0.2,
    )
    // The studio has been waiting underneath, on the same ground.
    .to(stage, { autoAlpha: 0, duration: 0.3, ease: 'none' }, dive + depth)
    .to({}, { duration: 0.04 });

  // The numeral's face may arrive after the first measurement.
  const { fontWeight, fontFamily } = getComputedStyle(count);
  let live = true;
  void document.fonts
    .load(`${fontWeight} 1em ${fontFamily}`, '30')
    .then(() => live && ScrollTrigger.refresh());

  return () => {
    live = false;
    seam.dataset.headerTone = 'split';
    delete seam.dataset.scroll;
  };
}
