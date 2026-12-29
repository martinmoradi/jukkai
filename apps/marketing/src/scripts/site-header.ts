import { FIRST_CALL } from '#/data/first-call';

const callSelector = `a[href="${FIRST_CALL.href}"]`;

/** Match the navigation buttons to the section passing beneath them. */
export function initSiteHeader() {
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  if (!header || !window.IntersectionObserver) return;
  const studio = document.getElementById('architecture');
  const invitation = studio?.querySelector<HTMLElement>('[data-invitation]');
  const portfolio = invitation?.querySelector<HTMLAnchorElement>(
    'a[href="/projets/"]',
  );
  const call = invitation?.querySelector<HTMLAnchorElement>(callSelector);
  const duplicate = header.querySelector<HTMLAnchorElement>(callSelector);
  const calls = [
    ...document.querySelectorAll<HTMLAnchorElement>(`main ${callSelector}`),
  ];
  const paper = document.getElementById('pourquoi');
  const sections = [
    ...document.querySelectorAll<HTMLElement>('main > *, body > footer'),
  ].flatMap((section) => [
    // Follow consecutive colour bands in page order before their parent.
    ...section.querySelectorAll<HTMLElement>(':scope > [data-header-tone]'),
    section,
  ]);
  const visible = new Set<Element>();
  let current: HTMLElement | undefined;
  const tint = () => {
    header.toggleAttribute('data-over-footer', current?.tagName === 'FOOTER');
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
  const follow = () => {
    // The observer excludes the area above the buttons' centre. The studio
    // stays in view under the next section while its invitation is sticky.
    let behind = sections.find((section) => visible.has(section));
    if (call && duplicate && paper) {
      const { bottom } = call.getBoundingClientRect();
      const edge = paper.getBoundingClientRect().top;
      const height = header.offsetHeight;
      if (behind === studio && edge <= height / 2) behind = paper;

      const covered = edge < bottom;
      if (portfolio)
        portfolio.toggleAttribute(
          'inert',
          edge < portfolio.getBoundingClientRect().bottom,
        );
      if (covered && document.activeElement === call) {
        duplicate.removeAttribute('inert');
        duplicate.focus({ preventScroll: true });
      }
      call.toggleAttribute('inert', covered);
    }
    if (duplicate) {
      const fullyVisible = calls.some((link) => {
        if (link.hasAttribute('inert')) return false;
        const { top, bottom } = link.getBoundingClientRect();
        return (
          top >= header.offsetHeight && bottom <= innerHeight && bottom > top
        );
      });
      duplicate.toggleAttribute(
        'inert',
        fullyVisible && document.activeElement !== duplicate,
      );
    }
    if (current === behind) return;
    current = behind;
    tint();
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
  const tones = new MutationObserver(tint);
  sections.forEach((section) =>
    tones.observe(section, {
      attributes: true,
      attributeFilter: ['data-header-tone'],
    }),
  );
  sections.forEach((section) => observer.observe(section));
  if (invitation && call && duplicate && paper) {
    // At a deep link the sticky layout can start entirely above the viewport.
    const carousel = studio?.querySelector('[data-projects]');
    if (carousel)
      new MutationObserver(follow).observe(carousel, {
        attributes: true,
        attributeFilter: ['data-scroll'],
      });
    // Intersection alone cannot detect another section covering a sticky link.
    observer.observe(invitation);
  }
  if (duplicate && calls.length) {
    calls.forEach((link) => observer.observe(link));
    window.addEventListener(
      'scroll',
      () => {
        if (
          (invitation && visible.has(invitation)) ||
          calls.some((link) => visible.has(link))
        )
          follow();
      },
      { passive: true },
    );
    window.addEventListener('resize', follow);
    duplicate.addEventListener('blur', follow);
  }
}
