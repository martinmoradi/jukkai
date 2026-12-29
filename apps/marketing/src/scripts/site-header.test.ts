import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { initSiteHeader } from './site-header';

type Change = { target: Element; isIntersecting: boolean };
let notify: (changes: Change[]) => void;

const section = (id: string) => document.getElementById(id)!;
const header = () => document.querySelector<HTMLElement>('[data-site-header]')!;

function showInvitation() {
  const studio = section('studio');
  studio.id = 'architecture';
  header().innerHTML = `
    <a href="/galerie/">Galerie</a>
    <a id="duplicate" href="/contact/#appel">Faire connaissance</a>`;
  studio.innerHTML = `
    <div id="projects" data-projects></div>
    <div id="invitation" data-invitation>
      <a id="portfolio" href="/projets/">Voir les réalisations</a>
      <a id="call" href="/contact/#appel">Faire connaissance gratuitement</a>
    </div>`;
  studio.insertAdjacentHTML(
    'afterend',
    `
    <section id="pourquoi" data-header-tone="light" style="background-color: rgb(248, 246, 240)"></section>
    <section id="missions" data-header-tone="light" style="background-color: rgb(248, 246, 240)"></section>`,
  );
  const call = section('call');
  const duplicate = section('duplicate');
  const paper = section('pourquoi');
  const place = (top: number, edge: number) => {
    vi.spyOn(call, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, top, 200, 44),
    );
    vi.spyOn(paper, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, edge, 1000, innerHeight),
    );
    window.dispatchEvent(new Event('scroll'));
  };
  vi.spyOn(header(), 'offsetHeight', 'get').mockReturnValue(76);
  place(innerHeight - 20, innerHeight);
  initSiteHeader();
  notify(
    [studio, section('invitation'), paper].map((target) => ({
      target,
      isIntersecting: true,
    })),
  );
  return { call, duplicate, place };
}

beforeEach(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (changes: Change[]) => void) {
        notify = callback;
      }
      observe() {}
    },
  );
  document.body.innerHTML = `
    <header data-site-header data-tone="dark"></header>
    <main>
      <section id="hero" data-home-film data-header-tone="dark" style="background-color: rgb(38, 27, 20)"></section>
      <section id="story"></section>
      <section id="studio" data-header-tone="dark" style="background-color: rgb(32, 27, 26)"></section>
    </main>
    <footer id="footer" data-header-tone="dark" style="background-color: rgb(29, 29, 27)"></footer>`;
  initSiteHeader();
});
afterEach(() => vi.unstubAllGlobals());

describe('site header', () => {
  it('lets the portfolio invitation take over from the header while fully visible', () => {
    header().innerHTML =
      '<a id="duplicate" href="/contact/#appel">Faire connaissance</a>';
    section('story').innerHTML =
      '<a id="call" href="/contact/#appel">Faire connaissance gratuitement</a>';
    const link = section('call');
    const position = vi.spyOn(link, 'getBoundingClientRect');
    position.mockReturnValue(new DOMRect(0, 100, 280, 44));
    vi.spyOn(header(), 'offsetHeight', 'get').mockReturnValue(76);
    initSiteHeader();
    notify([{ target: link, isIntersecting: true }]);
    expect(section('duplicate')).toHaveAttribute('inert');
    position.mockReturnValue(new DOMRect(0, 64, 280, 44));
    window.dispatchEvent(new Event('scroll'));
    expect(section('duplicate')).not.toHaveAttribute('inert');
  });

  it('uses the transparent navigation only over the homepage film', () => {
    notify([{ target: section('hero'), isIntersecting: true }]);
    expect(header().hasAttribute('data-over-film')).toBe(true);

    notify([
      { target: section('hero'), isIntersecting: false },
      { target: section('studio'), isIntersecting: true },
    ]);
    expect(header().hasAttribute('data-over-film')).toBe(false);
  });

  it('follows the section behind the buttons, not the ones below it', () => {
    notify([
      { target: section('story'), isIntersecting: true },
      { target: section('studio'), isIntersecting: true },
    ]);
    expect(header().dataset.tone).toBe('light');
    expect(header().style.getPropertyValue('--ground')).toBe('');

    notify([{ target: section('story'), isIntersecting: false }]);
    expect(header().dataset.tone).toBe('dark');
    expect(header().style.getPropertyValue('--ground')).toBe('rgb(32, 27, 26)');
  });

  it('restores the earlier section when scrolling back up', () => {
    notify([{ target: section('studio'), isIntersecting: true }]);
    notify([{ target: section('story'), isIntersecting: true }]);
    expect(header().dataset.tone).toBe('light');
    expect(header().style.getPropertyValue('--ground')).toBe('');
  });

  it('follows a section that changes ground while it stays behind the buttons', async () => {
    notify([{ target: section('story'), isIntersecting: true }]);
    expect(header().dataset.tone).toBe('light');
    section('story').dataset.headerTone = 'dark';
    await Promise.resolve();
    expect(header().dataset.tone).toBe('dark');
  });

  it('follows a dark opening onto the surrounding paper and back', () => {
    section('story').innerHTML =
      '<div id="lead" data-header-tone="dark"></div>';
    initSiteHeader();
    notify([
      { target: section('story'), isIntersecting: true },
      { target: section('lead'), isIntersecting: true },
    ]);
    expect(header().dataset.tone).toBe('dark');
    notify([{ target: section('lead'), isIntersecting: false }]);
    expect(header().dataset.tone).toBe('light');
    notify([{ target: section('lead'), isIntersecting: true }]);
    expect(header().dataset.tone).toBe('dark');
  });

  it('switches from the portrait to the charcoal band and back', () => {
    section('story').innerHTML = `
      <div id="portrait" data-header-tone="light"></div>
      <div id="pairs" data-header-tone="dark"></div>`;
    initSiteHeader();
    notify([
      { target: section('story'), isIntersecting: true },
      { target: section('portrait'), isIntersecting: true },
      { target: section('pairs'), isIntersecting: true },
    ]);
    expect(header().dataset.tone).toBe('light');
    notify([{ target: section('portrait'), isIntersecting: false }]);
    expect(header().dataset.tone).toBe('dark');
    notify([{ target: section('portrait'), isIntersecting: true }]);
    expect(header().dataset.tone).toBe('light');
  });

  it('yields to the footer and returns on the way back up', () => {
    notify([{ target: section('footer'), isIntersecting: true }]);
    expect(header()).toHaveAttribute('data-over-footer');
    expect(header().dataset.tone).toBe('dark');
    expect(header().style.getPropertyValue('--ground')).toBe('rgb(29, 29, 27)');
    notify([{ target: section('story'), isIntersecting: true }]);
    expect(header()).not.toHaveAttribute('data-over-footer');
  });

  it('only hides the duplicate while the whole invitation link is available', () => {
    const { call, duplicate, place } = showInvitation();
    expect(duplicate).not.toHaveAttribute('inert');
    place(innerHeight - 44, innerHeight);
    expect(duplicate).toHaveAttribute('inert');
    expect(header().querySelector('a[href="/galerie/"]')).not.toHaveAttribute(
      'inert',
    );
    place(75, 600);
    expect(duplicate).not.toHaveAttribute('inert');
    place(300, 344);
    expect(duplicate).toHaveAttribute('inert');
    expect(call).not.toHaveAttribute('inert');
    place(300, 343);
    expect(duplicate).not.toHaveAttribute('inert');
    expect(call).toHaveAttribute('inert');
    place(300, 400);
    expect(call).not.toHaveAttribute('inert');
    expect(duplicate).toHaveAttribute('inert');
  });

  it('keeps the projects link reachable until the paper covers it and restores it on reversal', () => {
    const { call, place } = showInvitation();
    const portfolio = section('portfolio');
    vi.spyOn(portfolio, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 320, 200, 44),
    );
    place(600, 500);
    expect(call).toHaveAttribute('inert');
    expect(portfolio).not.toHaveAttribute('inert');
    place(600, 363);
    expect(portfolio).toHaveAttribute('inert');
    place(600, 364);
    expect(portfolio).not.toHaveAttribute('inert');
  });

  it('keeps focus on an available call link when the paper covers the invitation', () => {
    const { call, duplicate, place } = showInvitation();
    duplicate.focus();
    place(300, 500);
    expect(duplicate).toHaveFocus();
    expect(duplicate).not.toHaveAttribute('inert');
    call.focus();
    expect(duplicate).toHaveAttribute('inert');
    place(300, 320);
    expect(duplicate).toHaveFocus();
    expect(duplicate).not.toHaveAttribute('inert');
    expect(call).toHaveAttribute('inert');
  });

  it('updates the offscreen invitation when sticky mode starts after a direct visit to missions', async () => {
    const { call, duplicate, place } = showInvitation();
    place(-900, -640);
    notify([
      { target: section('architecture'), isIntersecting: false },
      { target: section('invitation'), isIntersecting: false },
      { target: section('pourquoi'), isIntersecting: false },
      { target: section('missions'), isIntersecting: true },
    ]);
    expect(call).not.toHaveAttribute('inert');
    place(-184, -640);
    section('projects').dataset.scroll = '';
    await Promise.resolve();
    expect(call).toHaveAttribute('inert');
    expect(duplicate).not.toHaveAttribute('inert');
    place(-900, -640);
    delete section('projects').dataset.scroll;
    await Promise.resolve();
    expect(call).not.toHaveAttribute('inert');
  });

  it('uses the covering section’s tone and actual colour as it crosses the buttons', () => {
    const { place } = showInvitation();
    place(300, 39);
    expect(header().dataset.tone).toBe('dark');
    place(300, 38);
    expect(header().dataset.tone).toBe('light');
    expect(header().style.getPropertyValue('--ground')).toBe(
      'rgb(248, 246, 240)',
    );
    place(300, 39);
    expect(header().dataset.tone).toBe('dark');
    expect(header().style.getPropertyValue('--ground')).toBe('rgb(32, 27, 26)');
    notify([
      { target: section('architecture'), isIntersecting: false },
      { target: section('invitation'), isIntersecting: false },
      { target: section('pourquoi'), isIntersecting: false },
      { target: section('missions'), isIntersecting: true },
    ]);
    expect(header().dataset.tone).toBe('light');
    expect(header().style.getPropertyValue('--ground')).toBe(
      'rgb(248, 246, 240)',
    );
  });
});
