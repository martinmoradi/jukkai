/** Tint the navigation with the ground of the section passing beneath it. */
export function initSiteHeader() {
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  if (!header || !window.IntersectionObserver) return;
  const sections = [
    ...document.querySelectorAll<HTMLElement>('main > *, body > footer'),
  ];
  const visible = new Set<Element>();
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
      });
      // The area above the header's lower edge is excluded, so the first
      // visible section in document order is the one touching the navigation.
      const current = sections.find((section) => visible.has(section));
      if (!current) return;
      header.dataset.tone = current.dataset.headerTone ?? 'light';
      const ground = getComputedStyle(current).backgroundColor;
      if (!ground || ground === 'transparent' || ground === 'rgba(0, 0, 0, 0)')
        header.style.removeProperty('--ground');
      else header.style.setProperty('--ground', ground);
    },
    { rootMargin: `-${header.offsetHeight}px 0px 0px` },
  );
  sections.forEach((section) => observer.observe(section));
}
