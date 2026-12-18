import type { gsap as Gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const all = <T extends Element = HTMLElement>(
  root: ParentNode,
  query: string,
) => [...root.querySelectorAll<T>(query)];

/**
 * The static page shows the whole portrait and the blue pair. The enclosing
 * gsap.matchMedia context restores them when reduced motion is enabled.
 */
export function animateIntroduction(gsap: typeof Gsap) {
  const root = document.querySelector<HTMLElement>('[data-introduction]');
  const dive = document.querySelector<HTMLElement>('[data-dive]');
  if (!root || !dive) return;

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

  // Lift the portrait over charcoal, then settle it into its slot as the
  // caption arrives. The gap to the paragraph stays fixed from there on.
  const drift = 14;
  gsap.fromTo(
    root.querySelector('[data-portrait]'),
    { yPercent: drift },
    {
      yPercent: 0,
      ease: 'sine.out',
      scrollTrigger: {
        trigger: root.querySelector('[data-founder]'),
        start: `top+=${drift}% bottom`,
        end: 'bottom bottom',
        scrub: true,
      },
    },
  );

  animatePairs(gsap, root.querySelector<HTMLElement>('[data-pairs]')!);
  return animateYears(gsap, dive);
}

/** Uncover the studio from below and the artwork from above. Only the
 * incoming photographs move, leaving the previous pair intact underneath. */
function animatePairs(gsap: typeof Gsap, stage: HTMLElement) {
  const pairs = all(stage, '[data-pair]');
  const sequence = gsap.timeline({
    repeat: -1,
    scrollTrigger: {
      trigger: stage,
      start: 'top bottom',
      end: 'bottom top',
      toggleActions: 'play pause resume pause',
    },
  });

  pairs.forEach((current, index) => {
    const next = pairs[(index + 1) % pairs.length];
    sequence
      .set(next, { visibility: 'visible', zIndex: 1 }, '+=2.8')
      .fromTo(
        all(next, 'img'),
        {
          clipPath: (side: number) =>
            side ? 'inset(0% 0% 90% 0%)' : 'inset(90% 0% 0% 0%)',
          yPercent: (side: number) => (side ? -10 : 10),
        },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          yPercent: 0,
          duration: 1.5,
          ease: 'power2.inOut',
          immediateRender: false,
        },
      )
      .set(current, { visibility: 'hidden' })
      .set(next, { zIndex: 0 });
  });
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
  const legend = all(years, '[data-practice], [data-unit]');
  dive.dataset.scroll = '';

  // The point the page falls into, and how far it must fall to see only ink.
  const fall = { x: 0, y: 0, scale: 30 };
  const measure = () => {
    dive.style.setProperty('--stage-height', `${stage.clientHeight}px`);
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
    fall.y = stage.clientHeight - innerHeight / 2 - (count.offsetTop + originY);
    fall.scale = Math.min(64, (1.4 * reach) / (stroke.width * size));
    gsap.set(count, { transformOrigin: `${originX}px ${originY}px` });
  };
  measure();

  const depth = 1.7;
  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: dive,
      // Pin the final screen of the passage, even when the copy runs longer.
      start: 'bottom 180%',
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
    dive.style.removeProperty('--stage-height');
    dive.dataset.headerTone = 'light';
    delete dive.dataset.scroll;
  };
}
