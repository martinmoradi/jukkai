import { gsap } from 'gsap';
import { afterEach, beforeEach, expect, it, onTestFinished, vi } from 'vitest';

import { createWheelScroll } from './wheel-scroll';

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal('scrollTo', vi.fn());
  // Vitest wraps window in a proxy, so Lenis reads the viewport like an element.
  vi.stubGlobal('clientHeight', innerHeight);
  vi.stubGlobal('scrollHeight', 4000);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function wheel(target: Element = document.body) {
  const event = new WheelEvent('wheel', {
    deltaY: 480,
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event;
}

it('covers about 90% of a wheel gesture in half a second, even after a slow frame', () => {
  const add = vi.spyOn(gsap.ticker, 'add');
  const { lenis, destroy } = createWheelScroll(gsap);
  onTestFinished(destroy);
  const tick = add.mock.calls[0][0];
  tick(0.01, 10, 1, 0);
  expect(wheel().defaultPrevented).toBe(true);
  tick(0.41, 400, 2, 0);
  expect(lenis.animatedScroll).toBeLessThan(120);
  for (let frame = 1; frame <= 9; frame++) {
    tick(0.41 + frame * 0.05, 50, frame + 2, 0);
  }
  expect(lenis.animatedScroll).toBeGreaterThan(420);
  expect(lenis.animatedScroll).toBeLessThan(440);
  expect(lenis.targetScroll).toBe(480);
});

it('cancels momentum on viewer open and leaves the wheel to the viewer until close', async () => {
  const viewer = document.createElement('dialog');
  document.body.append(viewer);
  const { lenis, destroy } = createWheelScroll(gsap);
  onTestFinished(destroy);
  wheel();
  expect(lenis.targetScroll).toBe(480);
  viewer.open = true;
  await Promise.resolve();
  expect(lenis.targetScroll).toBe(0);
  expect(wheel(viewer).defaultPrevented).toBe(false);
  expect(lenis.targetScroll).toBe(0);
  viewer.open = false;
  await Promise.resolve();
  expect(wheel().defaultPrevented).toBe(true);
  expect(lenis.targetScroll).toBe(480);
});
