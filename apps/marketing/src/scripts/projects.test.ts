import { fireEvent, screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, expect, it } from 'vitest';

import { initProjects } from './projects';

beforeEach(() => {
  document.body.innerHTML = `
    <div data-projects role="region">
      <figure data-slide><figcaption>Cuisine <small>© A</small></figcaption></figure>
      <figure data-slide><figcaption>Bureaux <small>© B</small></figcaption></figure>
      <figure data-slide><figcaption>Restaurant <small>© C</small></figcaption></figure>
      <div data-count></div>
      <div data-title role="status"></div>
      <button data-prev>Précédent</button>
      <button data-next>Suivant</button>
    </div>`;
  initProjects();
});

it('keeps the photograph, credit and count together across keyboard and button wraparound', async () => {
  const user = userEvent.setup();
  const caption = screen.getByRole('status');
  expect(caption).toHaveTextContent('Cuisine © A');
  await user.click(screen.getByRole('button', { name: 'Précédent' }));
  expect(caption).toHaveTextContent('Restaurant © C');
  expect(screen.getByRole('figure')).toHaveTextContent('Restaurant');
  expect(screen.getByText('03 / 03')).toBeVisible();

  await user.keyboard('{ArrowRight}');
  expect(caption).toHaveTextContent('Cuisine © A');
  expect(screen.getByText('01 / 03')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Suivant' }));
  expect(caption).toHaveTextContent('Bureaux © B');
});

it('only advances for a deliberate sideways swipe while reading vertically', () => {
  const region = screen.getByRole('region');
  const swipe = (clientX: number, clientY: number) => {
    fireEvent.touchStart(region, { touches: [{ clientX: 200, clientY: 200 }] });
    fireEvent.touchEnd(region, { changedTouches: [{ clientX, clientY }] });
  };
  swipe(120, 50);
  swipe(185, 200);
  expect(screen.getByRole('status')).toHaveTextContent('Cuisine');
  swipe(100, 190);
  expect(screen.getByRole('status')).toHaveTextContent('Bureaux');
  swipe(300, 215);
  expect(screen.getByRole('status')).toHaveTextContent('Cuisine');
});
