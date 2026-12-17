import { expect, it } from 'vitest';

import portrait from '#/assets/film/portrait-bleu.webp';
import { HOME_FILM } from '#/data/home-film';

import { filmCrop } from './home-film-renderer';

const shot = HOME_FILM.find(({ image }) => image === portrait)!;

// Project the painted eyes back onto the screen at the camera's pivot depth.
function eyes(aspect: number, zoom: number) {
  const { centre, cover } = filmCrop(1, aspect, zoom, shot.framing);
  const x = (point: number) => 0.5 + ((point - centre[0]) * zoom) / cover[0];
  return {
    left: x(0.26),
    right: x(0.675),
    height: 0.5 + ((0.26 - centre[1]) * zoom) / cover[1],
  };
}

it.each([16 / 9, 2500 / 1208, 3440 / 1440])(
  'keeps both painted eyes above the wordmark throughout the zoom at aspect %f',
  (aspect) => {
    for (const { zoom } of [shot.from, shot.to]) {
      const { left, right, height } = eyes(aspect, zoom);
      expect(left).toBeGreaterThan(0.1);
      expect(right).toBeLessThan(0.9);
      expect(height).toBeGreaterThan(0.2);
      expect(height).toBeLessThan(0.34);
    }
  },
);

it('leaves room around the right eye on tall phones', () => {
  for (const { zoom } of [shot.from, shot.to]) {
    const { right, height } = eyes(410 / 920, zoom);
    expect(right).toBeGreaterThan(0.6);
    expect(right).toBeLessThan(0.8);
    expect(height).toBeGreaterThan(0.2);
    expect(height).toBeLessThan(0.35);
  }
});

it('stops at the nearest photo edges when the requested placement cannot fit', () => {
  const { centre } = filmCrop(1, 1, 2, {
    subject: [0.05, 0.95],
    position: [0.5, 0.5],
  });
  expect(centre).toEqual([0.25, 0.75]);
});
