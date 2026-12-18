import type { gsap as Gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const all = <T extends Element = HTMLElement>(
  root: ParentNode,
  query: string,
) => [...root.querySelectorAll<T>(query)];

/**
 * The introduction is complete without this: every state set here is where an
 * element comes from, never where it rests. Call inside a gsap.matchMedia
 * context, which reverts the tweens; the returned function undoes the rest.
 */
export function animateIntroduction(gsap: typeof Gsap) {
  const root = document.querySelector<HTMLElement>('[data-introduction]');
  const seam = document.querySelector<HTMLElement>('[data-seam]');
  const dive = document.querySelector<HTMLElement>('[data-dive]');
  if (!root || !seam || !dive) return;

  // The hairlines leave the title together, once, at an even pace.
  gsap.fromTo(
    root.querySelector('[data-opening]'),
    { '--drawn': 0 },
    {
      '--drawn': 1,
      duration: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: root.querySelector('[data-transition]'),
        start: 'bottom bottom-=150',
        once: true,
      },
    },
  );

  lightSentence(gsap, root);

  animatePortrait(gsap, root.querySelector<HTMLElement>('[data-founder]')!);
  const settlePairs = animatePairs(gsap, seam);
  const settleYears = animateYears(gsap, dive);
  return () => {
    settlePairs();
    settleYears();
  };
}

/**
 * The portrait's two leaves slide along the seam and lock into one picture
 * as it reaches the middle of the screen, while the Galerie's paper rises
 * behind it faster than the page.
 */
function animatePortrait(gsap: typeof Gsap, founder: HTMLElement) {
  const portrait = founder.querySelector<HTMLElement>('[data-portrait]')!;
  const [studio, gallery] = all(portrait, '[data-leaf]');
  const slip = () => portrait.offsetHeight * 0.08;
  const arrival = {
    trigger: portrait,
    start: 'top bottom',
    end: 'center 62%',
    scrub: true,
    invalidateOnRefresh: true,
  };
  gsap.fromTo(
    studio,
    { y: slip },
    { y: 0, ease: 'sine.out', scrollTrigger: arrival },
  );
  gsap.fromTo(
    gallery,
    { y: () => -slip() },
    { y: 0, ease: 'sine.out', scrollTrigger: arrival },
  );
  gsap.fromTo(
    founder,
    { '--veil': 1 },
    {
      '--veil': 0,
      ease: 'none',
      scrollTrigger: {
        trigger: portrait,
        start: 'top bottom',
        end: 'top 15%',
        scrub: true,
      },
    },
  );
  // Both photographs scale from the seam, so the leaves stay in register.
  // At its highest point the crop leaves a little space above her hair.
  gsap.fromTo(
    all(portrait, 'img'),
    { yPercent: -5, scale: 1.052, transformOrigin: 'top center' },
    {
      yPercent: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: portrait,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    },
  );
  // Her name and her words catch up with the picture.
  for (const [query, lag] of [
    ['[data-identity]', 28],
    ['[data-voice]', 64],
  ] as const) {
    const line = founder.querySelector(query);
    gsap.fromTo(
      line,
      { y: lag },
      {
        y: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: portrait,
          start: 'bottom bottom',
          end: 'bottom 62%',
          scrub: true,
        },
      },
    );
  }
}

/**
 * The first pair opens out of the seam as it scrolls in. Choosing a colour
 * then crosses the pairs: the interior rises as the work comes down, and
 * back the other way. Nothing here holds the scroll.
 */
function animatePairs(gsap: typeof Gsap, seam: HTMLElement) {
  const stage = seam.querySelector<HTMLElement>('[data-pairs]')!;
  const inputs = all<HTMLInputElement>(seam, 'input[type="radio"]');
  const pairs = all(stage, '[data-pair]').map((pair) => ({
    root: pair,
    frames: all(pair, '[data-frame]'),
    images: all(pair, '[data-frame] img'),
    captions: all(pair, 'figcaption'),
    same: pair.querySelector<HTMLElement>('[data-same]')!,
    word: pair.querySelector<HTMLElement>('[data-word]')!,
  }));
  let current = Math.max(
    0,
    inputs.findIndex((input) => input.checked),
  );
  stage.dataset.crossing = '';
  pairs.forEach(({ root }, index) => {
    if (index !== current) root.style.visibility = 'hidden';
  });

  gsap
    .timeline({
      scrollTrigger: {
        trigger: stage,
        start: 'top 92%',
        end: 'top 34%',
        scrub: true,
      },
    })
    .fromTo(
      stage,
      { '--open': 0 },
      { '--open': 1, duration: 0.8, ease: 'power2.inOut' },
      0,
    )
    .fromTo(
      stage,
      { '--zoom': 1.24 },
      { '--zoom': 1, duration: 1, ease: 'power1.out' },
      0,
    )
    .fromTo(
      stage,
      { '--rise': 0 },
      { '--rise': 1, duration: 0.45, ease: 'power2.out' },
      0.47,
    )
    .fromTo(
      stage,
      { '--rise-word': 0 },
      { '--rise-word': 1, duration: 0.45, ease: 'power2.out' },
      0.55,
    )
    .fromTo(
      stage,
      { '--captions': 0 },
      { '--captions': 1, duration: 0.35, ease: 'none' },
      0.6,
    );

  // The charcoal lingers below the pairs, then withdraws ahead of the page.
  gsap.fromTo(
    seam,
    { '--hang': 1 },
    {
      '--hang': 0,
      ease: 'none',
      scrollTrigger: {
        trigger: seam,
        start: 'bottom bottom',
        end: 'bottom 60%',
        scrub: true,
      },
    },
  );

  let crossing: gsap.core.Timeline | undefined;
  const cross = () => {
    const to = inputs.findIndex((input) => input.checked);
    if (to < 0 || to === current) return;
    // A second choice lands the first one before it leaves.
    crossing?.progress(1);
    const previous = pairs[current];
    const next = pairs[to];
    // Later colours arrive from below on the studio's side; earlier ones return.
    const way = to > current ? 1 : -1;
    const [rising, falling] = way > 0 ? [0, 1] : [1, 0];
    current = to;
    gsap.set(next.root, { visibility: 'visible', zIndex: 1 });
    // « le même » stays in place: only its colour changes.
    gsap.set(next.same, { visibility: 'hidden' });
    crossing = gsap
      .timeline({
        defaults: { duration: 0.95, ease: 'power3.inOut' },
        onComplete: () => {
          previous.root.style.visibility = 'hidden';
          // Each pair keeps its tint on its own element.
          gsap.set(next.root, { clearProps: 'visibility,zIndex' });
          for (const { root: _, ...parts } of [previous, next])
            gsap.set(Object.values(parts).flat(), { clearProps: 'all' });
          crossing = undefined;
        },
      })
      .fromTo(
        next.frames[rising],
        { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)' },
        0,
      )
      .fromTo(
        next.frames[falling],
        { clipPath: 'inset(0% 0% 100% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)' },
        0,
      )
      .fromTo(next.images[rising], { yPercent: 16 }, { yPercent: 0 }, 0)
      .fromTo(next.images[falling], { yPercent: -16 }, { yPercent: 0 }, 0)
      .to(previous.images[rising], { yPercent: -12 }, 0)
      .to(previous.images[falling], { yPercent: 12 }, 0)
      .to(
        previous.word,
        { yPercent: -135 * way, duration: 0.45, ease: 'power2.in' },
        0,
      )
      .fromTo(
        next.word,
        { yPercent: 135 * way },
        { yPercent: 0, duration: 0.6, ease: 'power3.out' },
        0.36,
      )
      .to(previous.captions, { opacity: 0, duration: 0.25, ease: 'none' }, 0)
      .fromTo(
        next.captions,
        { opacity: 0 },
        { opacity: 1, duration: 0.4, ease: 'none' },
        0.5,
      );
  };
  inputs.forEach((input) => input.addEventListener('change', cross));

  return () => {
    inputs.forEach((input) => input.removeEventListener('change', cross));
    crossing?.progress(1).kill();
    pairs.forEach(({ root }) => root.style.removeProperty('visibility'));
    delete stage.dataset.crossing;
  };
}

// Keep the furthest point read even when matchMedia rebuilds the timeline.
let readingProgress = 0;

function lightSentence(gsap: typeof Gsap, root: HTMLElement) {
  if (readingProgress === 1) return;
  const title = root.querySelector('h2')!;
  // The studio photo changes line on phones. Follow its CSS order.
  const parts = all(title, '[data-light]').sort(
    (a, b) =>
      Number(getComputedStyle(a).order) - Number(getComputedStyle(b).order),
  );
  const reading = gsap.timeline({ paused: true });
  for (const [index, part] of parts.entries()) {
    reading.fromTo(
      part,
      { '--unread': '100%' },
      {
        '--unread': '0%',
        duration: Math.max(5, part.textContent.trim().length),
        ease: 'none',
      },
      index ? '>-1.5' : 0,
    );
  }
  reading.progress(readingProgress);
  // The arrow and direct fragment both land on the fully lit sentence.
  ScrollTrigger.create({
    trigger: title,
    start: 'top 80%',
    endTrigger: root,
    end: 'top top',
    once: true,
    onUpdate: ({ progress }) => {
      if (progress <= readingProgress) return;
      readingProgress = progress;
      reading.progress(progress);
    },
  });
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

/** Only the numeral holds. The studio is already beneath it. */
function animateYears(gsap: typeof Gsap, dive: HTMLElement) {
  const stage = dive.querySelector<HTMLElement>('[data-stage]')!;
  const years = dive.querySelector<HTMLElement>('[data-years]')!;
  const count = years.querySelector<HTMLElement>('[data-count]')!;
  const zero = count.querySelector<HTMLElement>('[data-zero]')!;
  const baseline = count.querySelector<HTMLElement>('[data-baseline]')!;
  const legend = all(years, '[data-unit], [data-since]');
  dive.dataset.scroll = '';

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

  const depth = 1.7;
  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: dive,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
      onRefreshInit: measure,
      onUpdate: ({ progress }) => {
        const tone = progress < 0.7 ? 'light' : 'dark';
        if (dive.dataset.headerTone !== tone) dive.dataset.headerTone = tone;
      },
    },
  });
  timeline
    .to(legend, { autoAlpha: 0, duration: 0.25, ease: 'none' }, 0)
    .to(
      count,
      {
        x: () => fall.x,
        y: () => fall.y,
        duration: depth * 0.7,
        ease: 'power2.inOut',
      },
      0,
    )
    .to(
      count,
      {
        scale: () => fall.scale,
        rotation: LEAN,
        duration: depth,
        ease: 'power3.in',
      },
      0,
    )
    // Whatever the face or the screen, the fall ends in solid ink.
    .fromTo(
      dive.querySelector('[data-ink]'),
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.2, ease: 'none' },
      depth - 0.2,
    )
    // The studio has been waiting underneath, on the same ground.
    .to(stage, { autoAlpha: 0, duration: 0.3, ease: 'none' }, depth)
    .to({}, { duration: 0.04 });

  // The numeral's face may arrive after the first measurement.
  const { fontWeight, fontFamily } = getComputedStyle(count);
  let live = true;
  void document.fonts
    .load(`${fontWeight} 1em ${fontFamily}`, '30')
    .then(() => live && ScrollTrigger.refresh());

  return () => {
    live = false;
    dive.dataset.headerTone = 'light';
    delete dive.dataset.scroll;
  };
}
