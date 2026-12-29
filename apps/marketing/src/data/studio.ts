import glass from '#/assets/film/cuisine-verriere.webp';
import reception from '#/assets/studio/accueil-corail.webp';
import seats from '#/assets/studio/assises.webp';
import games from '#/assets/studio/billard.webp';
import kitchen from '#/assets/studio/ilot.webp';
import swings from '#/assets/studio/salon-suspendu.webp';
import capri from '#/assets/studio/table-zellige.webp';
import { realisations } from '#/data/realisations';

export const slides = [
  {
    image: reception,
    title: 'L’accueil de bureaux',
    alt: 'Comptoir orange et bois sous un puits de lumière corail.',
    credit: 'C. Ablain',
  },
  {
    image: swings,
    title: 'Un tiers-lieu à Rennes',
    alt: 'Des assises vertes suspendues autour de tables rondes devant les fenêtres.',
    credit: 'Julie Brichet',
  },
  {
    image: kitchen,
    position: '38% center',
    title: 'La cuisine sur mesure',
    alt: 'Des suspensions en laiton au-dessus d’un îlot blanc dans une cuisine noire et bois.',
    credit: 'C. Ablain',
  },
  {
    image: seats,
    title: 'Des bureaux à Rennes',
    alt: 'Fauteuils jaunes et rouges autour d’une table noire.',
    credit: 'C. Ablain',
  },
  {
    image: games,
    title: 'Une salle de jeux',
    alt: 'Un billard rouge au pied de l’escalier, sous les lignes lumineuses du plafond.',
    credit: 'C. Ablain',
  },
  {
    image: glass,
    position: '86% center',
    title: 'La cuisine et son extension',
    alt: 'Un îlot en bois face à la verrière qui donne sur le jardin.',
    credit: 'C. Ablain · Architecte T. Rocher',
  },
  {
    image: capri,
    title: 'Une trattoria',
    alt: 'Une chaise rose et une table dressée contre un mur de carreaux bleu profond.',
    credit: 'Julie Brichet',
  },
].map((slide) => {
  // The homepage captions are editorial. Resolve the visit from the photograph
  // so a caption change or a new portfolio order cannot redirect the link.
  const project = realisations.find(
    ({ cover, spreads }) =>
      cover.src.src === slide.image.src ||
      spreads.some(({ photos }) =>
        photos.some(({ src }) => src.src === slide.image.src),
      ),
  );
  if (!project) throw new Error(`No project for ${slide.title}`);
  return { ...slide, project, href: `/projets/${project.slug}/` };
});
