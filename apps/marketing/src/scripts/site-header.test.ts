import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { initSiteHeader } from './site-header';

type Change = { target: Element; isIntersecting: boolean };
let notify: (changes: Change[]) => void;

const section = (id: string) => document.getElementById(id)!;
const header = () => document.querySelector<HTMLElement>('[data-site-header]')!;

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
    <footer id="footer" data-header-tone="dark" style="background-color: rgb(68, 28, 25)"></footer>`;
  initSiteHeader();
});
afterEach(() => vi.unstubAllGlobals());

describe('site header', () => {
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

  it('tints itself with the footer at the end of the page', () => {
    notify([{ target: section('footer'), isIntersecting: true }]);
    expect(header().dataset.tone).toBe('dark');
    expect(header().style.getPropertyValue('--ground')).toBe('rgb(68, 28, 25)');
  });
});
