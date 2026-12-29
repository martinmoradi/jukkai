import type { gsap as Gsap } from 'gsap';
import Lenis, { type LenisOptions } from 'lenis';

export const scrollScene =
  '(min-width: 800px) and (min-height: 540px) and (prefers-reduced-motion: no-preference)';
// A touchscreen can coexist with a trackpad. Touch pans stay native.
export const wheelMotion = `${scrollScene} and ((any-pointer: fine) or (not (any-pointer: coarse)))`;

export function createWheelScroll(
  gsap: typeof Gsap,
  update?: () => void,
  filter?: LenisOptions['virtualScroll'],
) {
  const dialogs = Array.from(document.querySelectorAll('dialog'));
  const lenis = new Lenis({
    // Cover 90% of a wheel gesture in about half a second.
    lerp: 0.075,
    stopInertiaOnNavigate: true,
    virtualScroll: (data) => {
      if (
        document.documentElement.hasAttribute('data-page-transition') ||
        dialogs.some((dialog) => dialog.open)
      )
        return false;
      return filter?.(data) ?? true;
    },
  });
  // A slow frame before the gesture shouldn't consume the start of the scroll.
  let time = 0;
  const tick = (_seconds: number, deltaMs: number) => {
    time += Math.min(deltaMs, 50);
    lenis.raf(time);
  };
  if (update) lenis.on('scroll', update);
  gsap.ticker.add(tick);

  const reset = () => lenis.reset();
  window.addEventListener('popstate', reset);
  document.addEventListener('jukkai:transition-start', reset);
  // A viewer can open while the underlying page is still coasting.
  const observer = new MutationObserver(reset);
  dialogs.forEach((dialog) =>
    observer.observe(dialog, { attributeFilter: ['open'] }),
  );

  return {
    lenis,
    destroy: () => {
      observer.disconnect();
      window.removeEventListener('popstate', reset);
      document.removeEventListener('jukkai:transition-start', reset);
      gsap.ticker.remove(tick);
      lenis.destroy();
    },
  };
}
