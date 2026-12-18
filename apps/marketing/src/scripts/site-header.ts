/** Match the navigation buttons to the section passing beneath them. */
export function initSiteHeader() {
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  if (!header || !window.IntersectionObserver) return;
  const sections = [
    ...document.querySelectorAll<HTMLElement>('main > *, body > footer'),
  ].flatMap((section) => {
    // When the opening has its own ground, it takes precedence over
    // the surrounding section until it leaves the header.
    const lead = section.firstElementChild;
    return lead instanceof HTMLElement && lead.hasAttribute('data-header-tone')
      ? [lead, section]
      : [section];
  });
  const visible = new Set<Element>();
  // The area above the buttons' centre is excluded, so the first visible
  // section in document order is the one behind them.
  const follow = () => {
    const current = sections.find((section) => visible.has(section));
    if (!current) return;
    header.dataset.tone = current.dataset.headerTone ?? 'light';
    header.toggleAttribute(
      'data-over-film',
      current.hasAttribute('data-home-film'),
    );
    const ground = getComputedStyle(current).backgroundColor;
    if (!ground || ground === 'transparent' || ground === 'rgba(0, 0, 0, 0)')
      header.style.removeProperty('--ground');
    else header.style.setProperty('--ground', ground);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
      });
      follow();
    },
    { rootMargin: `-${header.offsetHeight / 2}px 0px 0px` },
  );
  // A held section can change ground while it stays behind the buttons.
  const tones = new MutationObserver(follow);
  sections.forEach((section) =>
    tones.observe(section, {
      attributes: true,
      attributeFilter: ['data-header-tone'],
    }),
  );
  sections.forEach((section) => observer.observe(section));
}
