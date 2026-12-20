// @vitest-environment node

import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { JSDOM } from 'jsdom';
import { expect, it, vi } from 'vitest';

import HomeClosing from '#/components/HomeClosing.astro';

vi.mock('#/data/home-reviews', () => ({ homeReviews: [] }));

it('goes directly from the budget to the first call when no reviews are selected', async () => {
  const container = await AstroContainer.create();
  const page = new JSDOM(await container.renderToString(HomeClosing));
  const { document } = page.window;
  expect(
    document.querySelector(
      '#budget + section[aria-labelledby="contact-title"]',
    ),
  ).not.toBeNull();
  expect(
    document.querySelector(
      '[aria-labelledby="voices-title"], #voices-title, blockquote',
    ),
  ).toBeNull();
  expect(document.body.textContent).not.toContain('Avis publiés sur Google');
  page.window.close();
});
