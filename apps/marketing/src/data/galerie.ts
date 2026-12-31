import stillLife from '#/assets/magazine/artwork-still-life.webp';
import bears from '#/assets/magazine/contrasting-bears.webp';
import dogs from '#/assets/magazine/dogs-scene.webp';
import mHope02 from '#/assets/magazine/m-hope-02.webp';
import mHope04 from '#/assets/magazine/m-hope-04.webp';
import misterZion from '#/assets/magazine/mister-zion-01.webp';
import nina from '#/assets/magazine/nina-bruneau.webp';
import portrait from '#/assets/magazine/yoann-bonneville.webp';

/** Artist names come from supplied metadata. These are not artwork titles. */
export const HERO_ARTWORK = {
  image: portrait,
  subject: 'le portrait aux yeux bleus',
  observation:
    'On se souvient du bleu des yeux. Et les paupières ? L’une est jaune, l’autre est rose.',
  caption: 'Yoann Bonneville · Peinture',
  alt: 'Portrait peint par Yoann Bonneville, traversé de bleu, de rose et de jaune, avec des yeux bleus et une matière en relief.',
} as const;

/** Scene captions describe photographs, without inventing attribution or stock. */
export const GALERIE_IMAGES = [
  {
    image: stillLife,
    caption: 'Objets en conversation',
    detail: 'Scène photographiée',
    alt: 'Grande figurine peinte bleu nuit, bombes de peinture et pièce d’échecs dorée réunies sur une table.',
  },
  {
    image: dogs,
    caption: 'Deux sculptures et un vrai chien',
    detail: 'Scène photographiée',
    alt: 'Deux sculptures de chiens, l’une blanche et l’autre rouge, sur une table ; Rio les observe depuis un fauteuil.',
  },
  {
    image: bears,
    caption: 'Deux ours, deux univers',
    detail: 'Scène photographiée',
    alt: 'Deux figurines d’ours côte à côte sur un socle blanc : l’une éclaboussée de jaune, de rose et de bleu, l’autre noire striée de bleu et de blanc.',
  },
] as const;

/** The same five works in the spiral and the close-ups. The subjects describe what to look for. */
export const SPIRAL_ARTWORKS = [
  {
    image: mHope02,
    subject: 'les cinq chats noirs',
    observation:
      'Les chats noirs ont une ombre, les bonshommes n’en ont pas. Regardez les pattes de celui qui fait le dos rond.',
    caption: 'M. Hope · Peinture',
    alt: 'Composition de M. Hope avec des chats noirs en relief, des personnages colorés et des motifs dessinés dans un cadre blanc.',
  },
  {
    image: mHope04,
    subject: 'l’ours sur fond jaune',
    observation:
      'Tout le monde sourit, même les nuages. L’ours, lui, a l’air de se demander ce qu’il fait dans ce tableau.',
    caption: 'M. Hope · Peinture',
    alt: 'Composition de M. Hope sur fond jaune, avec une figurine blanche, des étoiles et des nuages bleus dans un cadre blanc.',
  },
  {
    image: misterZion,
    subject: 'l’abeille',
    observation:
      'Une seule abeille ? Dans le bleu, d’autres se dessinent en blanc. L’une d’elles vole juste sous l’aile de l’ange.',
    caption: 'Mister Zion · Peinture',
    alt: 'Abeille jaune et noire de Mister Zion, au-dessus d’une main gantée de blanc, sur un fond bleu et rose couvert de dessins et de lettres.',
  },
  {
    image: nina,
    subject: 'le personnage solaire',
    observation:
      'Deux croix pour les yeux, une couture en guise de sourire. Vous avez vu le deuxième cœur, sur la joue ?',
    caption: 'Nina Bruneau · Peinture',
    alt: 'Personnage solaire multicolore de Nina Bruneau, entouré de fleurs et de motifs sur fond sombre.',
  },
  HERO_ARTWORK,
] as const;
