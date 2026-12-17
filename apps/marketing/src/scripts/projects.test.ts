import { fireEvent, screen } from '@testing-library/dom';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, expect, it } from 'vitest';

import { initProjects } from './projects';

beforeEach(() => {
  document.body.innerHTML = `
    <div data-projects role="region">
      <figure data-slide><figcaption>Cuisine</figcaption></figure>
      <figure data-slide><figcaption>Bureaux</figcaption></figure>
      <figure data-slide><figcaption>Restaurant</figcaption></figure>
      <button data-pick="2">Voir le restaurant</button>
      <div data-count></div>
      <div data-title role="status"></div>
      <button data-prev>Précédent</button>
      <button data-next>Suivant</button>
    </div>`;
  initProjects();
});

it('keeps the photograph, title and count together across keyboard and button wraparound', async () => {
  const user = userEvent.setup();
  const caption = screen.getByRole('status');
  expect(caption).toHaveTextContent('Cuisine');
  await user.click(screen.getByRole('button', { name: 'Précédent' }));
  expect(caption).toHaveTextContent('Restaurant');
  expect(screen.getByRole('figure')).toHaveTextContent('Restaurant');
  expect(screen.getByText('3 / 3')).toBeVisible();

  await user.keyboard('{ArrowRight}');
  expect(caption).toHaveTextContent('Cuisine');
  expect(screen.getByText('1 / 3')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Suivant' }));
  expect(caption).toHaveTextContent('Bureaux');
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

it('opens a surrounding photograph in the centre and continues from it', async () => {
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'Voir le restaurant' }));
  expect(screen.getByRole('figure')).toHaveTextContent('Restaurant');
  await user.keyboard('{ArrowLeft}');
  expect(screen.getByRole('status')).toHaveTextContent('Bureaux');
});
