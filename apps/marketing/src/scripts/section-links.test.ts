import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { initSectionLinks, watchSection } from './section-links';

let intersect: (visible: boolean) => void;
const scroll = vi.fn();

beforeEach(() => {
  document.body.innerHTML =
    '<main><section id="missions"></section><section id="budget"></section></main>';
  document.getElementById('missions')!.scrollIntoView = scroll;
  scroll.mockClear();
  history.replaceState({ visit: 3 }, '', '/?source=studio#missions');
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(
        callback: (
          entries: { isIntersecting: boolean }[],
          observer: unknown,
        ) => void,
      ) {
        intersect = (isIntersecting) => callback([{ isIntersecting }], this);
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  window.removeEventListener('hashchange', watchSection);
  vi.unstubAllGlobals();
  history.replaceState(null, '', '/');
});

function navigation(type: NavigationTimingType) {
  vi.stubGlobal('performance', { getEntriesByType: () => [{ type }] });
  return initSectionLinks();
}

it('keeps a fresh link through the jump and drops only the hash after leaving', () => {
  const follow = navigation('navigate');
  expect(scroll).not.toHaveBeenCalled();
  follow();
  expect(scroll).toHaveBeenCalledExactlyOnceWith({
    block: 'start',
    behavior: 'instant',
  });
  const length = history.length;
  intersect(false);
  intersect(true);
  expect(location.hash).toBe('#missions');
  intersect(false);
  expect(location.hash).toBe('');
  expect(location.search).toBe('?source=studio');
  expect(history.state).toEqual({ visit: 3 });
  expect(history.length).toBe(length);
});

it.each(['reload', 'back_forward'] as const)(
  'leaves the reading position to the browser on %s',
  (type) => {
    const finish = navigation(type);
    finish();
    expect(scroll).not.toHaveBeenCalled();
    expect(document.documentElement.style.overflowAnchor).toBe('');
    intersect(true);
    expect(location.hash).toBe('#missions');
    intersect(false);
    expect(location.hash).toBe('');
  },
);

it('recovers a reading position beyond the unenhanced carousel on refresh', () => {
  document.getElementById('missions')!.setAttribute('data-projects', '');
  const restore = vi.fn();
  vi.stubGlobal('scrollTo', restore);
  vi.stubGlobal('scrollY', 12883);
  navigation('navigate')();
  expect(scroll).toHaveBeenCalledOnce();
  window.dispatchEvent(new PageTransitionEvent('pagehide'));
  vi.stubGlobal('scrollY', 12288);
  const finish = navigation('reload');
  expect(restore).not.toHaveBeenCalled();
  finish();
  expect(restore).toHaveBeenCalledExactlyOnceWith({
    top: 12883,
    behavior: 'instant',
  });
  expect(scroll).toHaveBeenCalledOnce();
});

it('ignores a late departure from a previous section when another link wins', () => {
  navigation('navigate')();
  intersect(true);
  const oldSection = intersect;
  history.replaceState(null, '', '/#budget');
  window.dispatchEvent(new HashChangeEvent('hashchange'));
  oldSection(false);
  expect(location.hash).toBe('#budget');
  intersect(true);
  intersect(false);
  expect(location.hash).toBe('');
});
