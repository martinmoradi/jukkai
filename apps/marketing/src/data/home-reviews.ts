interface Review {
  before: string;
  emphasis: string;
  after: string;
  credit: string;
}

// Leave this selection empty to omit the entire Google reviews section.
export const homeReviews: readonly Review[] = [
  {
    before: 'Chaque choix nous a été expliqué et nous sommes toujours restés',
    emphasis: 'pleinement associés',
    after: 'au projet.',
    credit:
      'Evelyne M. · Rénovation d’une maison, 8\u00a0mois de travaux, 9\u00a0entreprises',
  },
  {
    before:
      'J’ai fait deux projets de rénovation avec Crystelle, un appartement et',
    emphasis: 'quelques années plus tard',
    after: 'une maison à refaire entièrement.',
    credit: 'Patrick M. · Appartement, puis maison',
  },
];
