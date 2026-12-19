interface Review {
  role: 'client' | 'partner';
  before: string;
  emphasis: string;
  after: string;
  credit: string;
}

// Keep this selection empty to omit the entire Houzz section.
export const homeReviews: readonly Review[] = [
  {
    role: 'client',
    before: 'nous avons fait des choix que nous n’aurions',
    emphasis: 'jamais osé',
    after: 'faire seuls',
    credit: 'lebranchu · Maison individuelle · mai\u00a02015',
  },
  {
    role: 'partner',
    before: 'sa réflexion d’agencement est un',
    emphasis: 'vrai plus',
    after: 'pour nous.',
    credit: 'Bakelite · Agence d’architecture · novembre\u00a02015',
  },
];
