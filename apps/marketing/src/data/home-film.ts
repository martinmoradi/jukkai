import chiens from '#/assets/film/chiens.webp';
import chiensDepth from '#/assets/film/chiens-depth.webp';
import fresque from '#/assets/film/fresque.webp';
import fresqueDepth from '#/assets/film/fresque-depth.webp';
import lampe from '#/assets/film/lampe-ambre.webp';
import lampeDepth from '#/assets/film/lampe-ambre-depth.webp';
import laque from '#/assets/film/laque-rouge.webp';
import laqueDepth from '#/assets/film/laque-rouge-depth.webp';
import ours from '#/assets/film/ours-bleu.webp';
import oursDepth from '#/assets/film/ours-bleu-depth.webp';
import portrait from '#/assets/film/portrait-bleu.webp';
import portraitDepth from '#/assets/film/portrait-bleu-depth.webp';
import reine from '#/assets/film/reine-doree.webp';
import reineDepth from '#/assets/film/reine-doree-depth.webp';
import restaurant from '#/assets/film/restaurant.webp';
import restaurantDepth from '#/assets/film/restaurant-depth.webp';
import suspensions from '#/assets/film/suspensions-laiton.webp';
import suspensionsDepth from '#/assets/film/suspensions-laiton-depth.webp';
import zellige from '#/assets/film/zellige.webp';
import zelligeDepth from '#/assets/film/zellige-depth.webp';

import type { Shot } from './home-film-edit';

/**
 * The homepage film: one eye moving between rooms and works. Cuts rhyme by
 * colour or form: cobalt tiles and a cobalt bear, brass lights and a gold
 * queen, red lacquer and a red dog, a painted wall and a painted face.
 * Titles name the project in the footer credits, as in the studio carousel.
 */
export const HOME_FILM = [
  {
    image: restaurant,
    depth: restaurantDepth,
    practice: 'studio',
    duration: 2600,
    centre: [
      [0.5, 0.5],
      [0.49, 0.5],
    ],
    from: { zoom: 1.04, dolly: 0, y: 0.023, focus: 0.15 },
    to: { zoom: 1.08, dolly: 0.12, y: -0.023, focus: 0.15 },
    aperture: 0.5,
    title: 'Le restaurant Le Capri',
    credit: 'Julie Brichet',
  },
  {
    image: zellige,
    depth: zelligeDepth,
    practice: 'studio',
    duration: 1500,
    centre: [
      [0.5, 0.47],
      [0.55, 0.5],
    ],
    from: { zoom: 1.06, x: 0.078, focus: 0.9 },
    to: { zoom: 1.06, x: -0.046, focus: 0.2 },
    aperture: 1.1,
    title: 'Le restaurant Le Capri',
    credit: 'Julie Brichet',
  },
  {
    image: ours,
    depth: oursDepth,
    practice: 'galerie',
    duration: 1700,
    centre: [
      [0.44, 0.3],
      [0.46, 0.45],
    ],
    from: { zoom: 1.04, x: -0.054, focus: 0.9 },
    to: { zoom: 1.1, x: 0.046, dolly: 0.06, focus: 0.9 },
  },
  {
    image: suspensions,
    depth: suspensionsDepth,
    practice: 'studio',
    duration: 1600,
    centre: [
      [0.5, 0.24],
      [0.42, 0.45],
    ],
    from: { zoom: 1.05, x: 0.07, y: 0.031, focus: 0.75 },
    to: { zoom: 1.08, x: -0.054, y: -0.016, focus: 0.75 },
    exposure: 0.74,
    title: 'Une cuisine ouverte',
    credit: 'C. Ablain',
  },
  {
    image: reine,
    depth: reineDepth,
    practice: 'galerie',
    duration: 1600,
    centre: [
      [0.5, 0.3],
      [0.46, 0.46],
    ],
    from: { zoom: 1.05, y: 0.078, x: 0.031, focus: 0.9 },
    to: { zoom: 1.07, y: -0.062, x: -0.016, focus: 0.9 },
  },
  {
    image: lampe,
    depth: lampeDepth,
    practice: 'studio',
    duration: 1500,
    centre: [
      [0.5, 0.55],
      [0.45, 0.5],
    ],
    from: { zoom: 1.04, x: -0.046, dolly: 0, focus: 0.2 },
    to: { zoom: 1.09, x: 0.031, dolly: 0.1, focus: 0.95 },
    aperture: 1,
    exposure: 0.9,
    title: 'Un tiers-lieu à Rennes',
    credit: 'Julie Brichet',
  },
  {
    image: laque,
    depth: laqueDepth,
    practice: 'studio',
    duration: 1300,
    centre: [
      [0.5, 0.45],
      [0.42, 0.5],
    ],
    from: { zoom: 1.06, x: 0.078, focus: 0.9 },
    to: { zoom: 1.06, x: -0.062, focus: 0.9 },
    exposure: 0.88,
    title: 'Une suspension laquée',
    credit: 'C. Ablain',
  },
  {
    image: chiens,
    depth: chiensDepth,
    practice: 'galerie',
    duration: 1900,
    centre: [
      [0.5, 0.5],
      [0.56, 0.5],
    ],
    from: { zoom: 1.04, x: -0.046, focus: 0.1 },
    to: { zoom: 1.12, x: 0.039, dolly: 0.08, focus: 0.75 },
    aperture: 0.9,
    exposure: 0.92,
  },
  {
    image: fresque,
    depth: fresqueDepth,
    practice: 'studio',
    duration: 1300,
    centre: [
      [0.5, 0.45],
      [0.5, 0.5],
    ],
    from: { zoom: 1.14, y: 0.078 },
    to: { zoom: 1.14, y: -0.078 },
    title: 'Le restaurant Le Capri',
    credit: 'Julie Brichet',
  },
  {
    image: portrait,
    depth: portraitDepth,
    practice: 'galerie',
    duration: 2000,
    centre: [
      [0.5, 0.55],
      [0.5, 0.5],
    ],
    from: { zoom: 1.2, x: -0.046, y: -0.031 },
    to: { zoom: 1.06, x: 0.046, y: 0.016 },
    exposure: 0.82,
  },
] satisfies (Shot & {
  image: ImageMetadata;
  depth: ImageMetadata;
  title?: string;
  credit?: string;
})[];
