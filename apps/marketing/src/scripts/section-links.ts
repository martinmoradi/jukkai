let observer: IntersectionObserver | undefined;

// Keep the section link available to copy until its destination leaves the
// viewport. A smooth jump may start several screens away from its target.
export function watchSection() {
  observer?.disconnect();
  const hash = location.hash;
  const target = document.getElementById(hash.slice(1));
  if (!target?.closest('main') || !window.IntersectionObserver) return;

  const header = document.querySelector<HTMLElement>('[data-site-header]');
  let arrived = false;
  observer = new IntersectionObserver(
    (entries, current) => {
      if (current !== observer || location.hash !== hash) return;
      for (const entry of entries) {
        if (entry.isIntersecting) arrived = true;
        else if (arrived) {
          current.disconnect();
          history.replaceState(
            history.state,
            '',
            location.pathname + location.search,
          );
          return;
        }
      }
    },
    // A section touching the bottom edge (About below the film) is offscreen.
    { rootMargin: `-${header?.offsetHeight ?? 0}px 0px -1px` },
  );
  observer.observe(target);
}

// The unenhanced page can be several screens shorter than the final one.
// Save the offset once on unload, before the browser clamps it on refresh.
function readingPosition() {
  const key = `jukkai:scroll:${location.pathname}`;
  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return;
    try {
      sessionStorage.setItem(key, String(scrollY));
    } catch {
      // Private browsing may disable storage. Native restoration still works.
    }
  });
  try {
    const saved = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    if (saved !== null && Number.isFinite(Number(saved))) return Number(saved);
  } catch {
    // Storage is optional.
  }
}

export function initSectionLinks() {
  window.addEventListener('hashchange', watchSection);
  const initialHash = location.hash;
  const [navigation] = performance.getEntriesByType(
    'navigation',
  ) as PerformanceNavigationTiming[];
  const restoring =
    navigation?.type === 'reload' || navigation?.type === 'back_forward';
  const position = document.querySelector(
    '[data-projects], [data-art-sequence], [data-project-invitation]',
  )
    ? readingPosition()
    : undefined;
  const root = document.documentElement;
  if (restoring) root.style.overflowAnchor = 'none';

  // Reconcile exactly once, after fonts and pinned stages have been measured.
  return () => {
    if (restoring) root.style.removeProperty('overflow-anchor');
    if (location.hash !== initialHash) return;
    if (restoring && typeof position === 'number') {
      window.scrollTo({ top: position, behavior: 'instant' });
    } else if (!restoring && initialHash) {
      document.getElementById(initialHash.slice(1))?.scrollIntoView({
        block: 'start',
        behavior: 'instant',
      });
    }
    if (initialHash) watchSection();
  };
}
