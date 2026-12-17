// @vitest-environment node

import { getByRole } from '@testing-library/dom';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { JSDOM } from 'jsdom';
import { expect, it } from 'vitest';

import EditorialButton from '#/components/EditorialButton.astro';

it('keeps one accessible link name and the native anchor attributes', async () => {
  const container = await AstroContainer.create();
  const label = 'Voir l’itinéraire';
  const appleMaps = 'https://maps.apple.com/?q=Chateaugiron';
  const html = await container.renderToString(EditorialButton, {
    props: {
      label,
      href: 'https://www.google.com/maps/',
      'data-apple-maps-url': appleMaps,
    },
  });
  const { document } = new JSDOM(html).window;
  const link = getByRole(document.body, 'link', { name: label });
  expect(link.getAttribute('href')).toBe('https://www.google.com/maps/');
  expect(link.dataset.appleMapsUrl).toBe(appleMaps);
  expect(link.textContent.replace(/\s+/g, ' ').trim()).toBe(label);
});
