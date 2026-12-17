import abeilleDepth from '#/assets/film/abeille-depth.webp';
import arbre from '#/assets/film/arbre.webp';
import arbreDepth from '#/assets/film/arbre-depth.webp';
import banquetteDepth from '#/assets/film/banquette-depth.webp';
import canopee from '#/assets/film/canopee.webp';
import canopeeDepth from '#/assets/film/canopee-depth.webp';
import chiens from '#/assets/film/chiens.webp';
import chiensDepth from '#/assets/film/chiens-depth.webp';
import cuisine from '#/assets/film/cuisine-verriere.webp';
import cuisineDepth from '#/assets/film/cuisine-verriere-depth.webp';
import galerie from '#/assets/film/galerie.webp';
import galerieDepth from '#/assets/film/galerie-depth.webp';
import laque from '#/assets/film/laque-rouge.webp';
import laqueDepth from '#/assets/film/laque-rouge-depth.webp';
import ours from '#/assets/film/ours-bleu.webp';
import oursDepth from '#/assets/film/ours-bleu-depth.webp';
import portrait from '#/assets/film/portrait-bleu.webp';
import portraitDepth from '#/assets/film/portrait-bleu-depth.webp';
import reine from '#/assets/film/reine-doree.webp';
import reineDepth from '#/assets/film/reine-doree-depth.webp';
import suspensions from '#/assets/film/suspensions-laiton.webp';
import suspensionsDepth from '#/assets/film/suspensions-laiton-depth.webp';
import abeille from '#/assets/magazine/hero/mister-zion-01.webp';
import banquette from '#/assets/studio/banquette.webp';

import type { Shot } from './home-film-edit';

/**
 * Alternate interiors and the Galerie, including the cut back to the banquette.
 * Pair brass with gold, the canopy with a bee, lacquer with a red dog and
 * sunlit blue velvet with painted blue eyes.
 * Titles name the project in the footer credits, as in the studio carousel.
 */
export const HOME_FILM = [
  {
    image: banquette,
    depth: banquetteDepth,
    duration: 2600,
    framing: { subject: [0.46, 0.416], position: [0.52, 0.27] },
    from: { zoom: 1.06, x: 0.045, focus: 0.2 },
    to: { zoom: 1.11, x: -0.04, dolly: 0.055, focus: 0.2 },
    aperture: 0.48,
    exposure: 1.18,
    title: 'Le restaurant Le Capri',
    credit: 'Julie Brichet',
  },
  {
    image: portrait,
    depth: portraitDepth,
    duration: 2000,
    // Keep the right eye clear of the wordmark even when only one eye fits.
    framing: { subject: [0.675, 0.26], position: [0.74, 0.28] },
    from: { zoom: 1.2, x: -0.046, y: -0.031 },
    to: { zoom: 1.06, x: 0.046, y: 0.016 },
    exposure: 0.82,
  },
  {
    image: cuisine,
    depth: cuisineDepth,
    duration: 1800,
    framing: { subject: [0.63, 0.42], position: [0.63, 0.42] },
    from: { zoom: 1.05, focus: 0.42 },
    to: { zoom: 1.1, x: 0.05, dolly: 0.055, focus: 0.42 },
    exposure: 0.96,
    title: 'Une verrière intérieure',
    credit: 'C. Ablain · Architecte T. Rocher',
  },
  {
    image: galerie,
    depth: galerieDepth,
    duration: 2100,
    framing: { subject: [0.116, 0.435], position: [0.38, 0.385] },
    from: { zoom: 1.04, x: -0.02 },
    to: { zoom: 1.085, x: 0.02, dolly: 0.04 },
    exposure: 1.06,
  },
  {
    image: arbre,
    depth: arbreDepth,
    duration: 1700,
    framing: { subject: [0.435, 0.54], position: [0.54, 0.5] },
    from: { zoom: 1.09, x: -0.048, focus: 0.2 },
    to: { zoom: 1.06, x: 0.04, focus: 0.2 },
    aperture: 0.56,
    title: 'Un tiers-lieu à Rennes',
    credit: 'Julie Brichet',
  },
  {
    image: ours,
    depth: oursDepth,
    duration: 1700,
    framing: { subject: [0.45, 0.25], position: [0.48, 0.35] },
    from: { zoom: 1.04, x: -0.054, focus: 0.9 },
    to: { zoom: 1.1, x: 0.046, dolly: 0.06, focus: 0.9 },
  },
  {
    image: suspensions,
    depth: suspensionsDepth,
    duration: 1600,
    framing: { subject: [0.43, 0.5], position: [0.5, 0.72] },
    from: { zoom: 1.05, x: 0.07, y: 0.031, focus: 0.75 },
    to: { zoom: 1.08, x: -0.054, y: -0.016, focus: 0.75 },
    exposure: 0.74,
    title: 'Une cuisine ouverte',
    credit: 'C. Ablain',
  },
  {
    image: reine,
    depth: reineDepth,
    duration: 1600,
    framing: { subject: [0.45, 0.21], position: [0.48, 0.33] },
    from: { zoom: 1.05, y: 0.078, x: 0.031, focus: 0.9 },
    to: { zoom: 1.07, y: -0.062, x: -0.016, focus: 0.9 },
  },
  {
    image: canopee,
    depth: canopeeDepth,
    duration: 1800,
    framing: { subject: [0.67, 0.59], position: [0.56, 0.4] },
    from: { zoom: 1.05, x: -0.024, y: 0.024 },
    to: { zoom: 1.09, x: 0.02, y: -0.03 },
    exposure: 1.08,
    title: 'Le restaurant Le Capri',
    credit: 'Julie Brichet',
  },
  {
    image: abeille,
    depth: abeilleDepth,
    duration: 1500,
    framing: { subject: [0.52, 0.38], position: [0.51, 0.4] },
    from: { zoom: 1.1, x: 0.02, y: -0.025 },
    to: { zoom: 1.05, x: -0.02, y: 0.025 },
    exposure: 0.83,
  },
  {
    image: laque,
    depth: laqueDepth,
    duration: 1300,
    framing: { subject: [0.32, 0.93], position: [0.37, 0.7] },
    from: { zoom: 1.06, x: 0.078, focus: 0.9 },
    to: { zoom: 1.06, x: -0.062, focus: 0.9 },
    exposure: 0.88,
    title: 'Une suspension laquée',
    credit: 'C. Ablain',
  },
  {
    image: chiens,
    depth: chiensDepth,
    duration: 1900,
    framing: { subject: [0.65, 0.42], position: [0.63, 0.39] },
    from: { zoom: 1.04, x: -0.046, focus: 0.1 },
    to: { zoom: 1.12, x: 0.039, dolly: 0.08, focus: 0.75 },
    aperture: 0.9,
    exposure: 0.92,
  },
] satisfies (Shot & {
  image: ImageMetadata;
  depth: ImageMetadata;
  title?: string;
  credit?: string;
})[];
