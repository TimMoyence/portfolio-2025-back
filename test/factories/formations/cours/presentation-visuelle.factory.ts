import { auMillionieme } from '../../../../src/common/domain/nombres/arrondi';
import { avecLesProduits } from '../../../../src/modules/formations/domain/cours/structure/arbre/ArbrePondere';

const IMAGE = 'https://images.example.test/deck/illustration.jpeg';

export function buildArbreDeDeuxGenerations(
  enTete: number,
  sousP: number,
  overrides: Readonly<Record<string, unknown>> = {},
): Record<string, unknown> {
  return {
    title: 'Un arbre pondéré',
    branches: avecLesProduits([
      {
        evenement: 'P',
        probabilite: enTete,
        branches: [
          { evenement: 'R', probabilite: sousP },
          { evenement: 'R̄', probabilite: auMillionieme(1 - sousP) },
        ],
      },
      { evenement: 'P̄', probabilite: auMillionieme(1 - enTete) },
    ]),
    description: 'Deux générations, produits en bout de chemin.',
    ...overrides,
  };
}

const ELEMENT = {
  title: 'Unité',
  description: 'Lire l’unité avant le nombre.',
};

export function buildReflexion(
  overrides: Readonly<Record<string, unknown>> = {},
): Record<string, unknown> {
  return {
    id: 'reflexion-1',
    type: 'reflection',
    question: 'Que faut-il demander avant de comparer ?',
    ...overrides,
  };
}

const IMAGE_ET_TEXTE = {
  title: 'La pièce probante',
  image: IMAGE,
  imageAlt: 'Registre comptable ouvert',
  paragraphs: ['Un total concordant ne prouve pas chaque ligne.'],
};

export const FIGURE_DE_COURBE_VALIDE = {
  formula: 'f(x) = −x² + 6x',
  xLabel: 'x',
  yLabel: 'f(x)',
  xRange: [0, 6],
  yRange: [0, 10],
  points: [
    { x: 0, y: 0 },
    { x: 1, y: 5 },
    { x: 2, y: 8 },
    { x: 3, y: 9 },
  ],
  description: 'Une colline qui monte de 0 à 9.',
};

export const PRESENTATIONS_VISUELLES_VALIDES: Readonly<
  Record<string, Readonly<Record<string, unknown>>>
> = {
  courbe: {
    title: 'La pente change à chaque point',
    figure: FIGURE_DE_COURBE_VALIDE,
    steps: [
      { title: 'La colline', text: 'f(x) = −x² + 6x monte puis descend.' },
      {
        title: 'En x = 1',
        text: 'La tangente monte de 4 pour 1 pas.',
        tangent: { x: 1, y: 5, slope: 4, label: 'pente 4' },
      },
    ],
  },
  hero: { title: 'Lire un chiffre', subtitle: 'BTS CG · deuxième année' },
  'method-path': {
    title: 'De la donnée à la décision',
    steps: [
      {
        id: 'lire',
        title: 'Lire',
        question: 'Qu’est-ce qui est mesuré ?',
        proof: 'Unité, période, périmètre.',
        result: 'Un chiffre défendable.',
      },
    ],
  },
  chart: {
    title: 'Chiffre d’affaires',
    labels: ['2024', '2025'],
    series: [{ label: 'CA', values: [120, 138] }],
  },
  effectifs: {
    title: 'Dix alternants sur vingt-cinq',
    groups: [
      {
        label: 'La classe',
        size: 25,
        marked: { label: 'En alternance', size: 10 },
      },
    ],
    total: 25,
    description: 'Vingt-cinq points, dont dix marqués.',
  },
  boxplot: {
    title: 'Délais de paiement des clients',
    unit: 'jours',
    axisRange: [0, 160],
    series: [
      { label: '2024', min: 25, q1: 38, median: 46.5, q3: 57, max: 78 },
      {
        label: '2025',
        min: 18,
        q1: 33,
        median: 42.5,
        q3: 58,
        max: 152,
        mean: 48.85,
        tone: 'gold',
      },
    ],
    description:
      'Deux boîtes à moustaches des délais de paiement, 2024 et 2025.',
  },
  scatter: {
    title: 'Données mobiles et SMS',
    xLabel: 'Rang de l’année',
    yLabel: 'Données consommées (Go par mois)',
    xRange: [0, 5],
    yRange: [0, 10],
    points: [
      { x: 0, y: 2.2 },
      { x: 1, y: 3.64 },
      { x: 2, y: 5.24, label: '2020' },
    ],
    meanPoint: { x: 1, y: 3.69 },
    line: { slope: 1.52, intercept: 2.17 },
    description: 'Nuage de trois points qui montent régulièrement.',
  },
  lesson: {
    title: 'Le point moyen',
    blocks: [
      {
        kind: 'definition',
        title: 'Définition',
        text: 'Le point moyen G a pour coordonnées les deux moyennes.',
        formula: 'G(x̄ ; ȳ)',
      },
      {
        kind: 'method',
        title: 'Au tableur',
        text: 'Deux moyennes, une par colonne.',
        steps: ['x̄ = MOYENNE(A2:A6)', 'ȳ = MOYENNE(B2:B6)'],
      },
    ],
  },
  grid: { title: 'Les quatre contrôles', items: [ELEMENT] },
  comparison: {
    title: 'Écart ou taux',
    columns: [{ label: 'Écart', items: ['En euros'] }],
  },
  stats: { title: 'Repères', stats: [{ value: '27,6 %', label: 'Taux' }] },
  reflection: { promptData: buildReflexion() },
  table: {
    title: 'Rapprochement',
    columns: [{ key: 'ligne', label: 'Ligne' }],
    rows: [{ ligne: 'F004' }],
  },
  'image-left': IMAGE_ET_TEXTE,
  'image-right': IMAGE_ET_TEXTE,
  illustration: {
    image: IMAGE,
    imageAlt: 'Schéma de l’exemple : cinq factures triées, médiane au milieu',
  },
  prompt: {
    title: 'L’IA analyste, tous ensemble',
    subtitle: 'Le professeur lance ce prompt ; la classe compare.',
    prompt:
      'Tu es analyste de données.\nDonnées : le classeur joint.\nQuestion 1 : le CA HT de Rennes ?',
  },
  'sort-review': {
    title: 'Correction du tri',
    source: { screenId: 'B2-01-A1-05-ANATOMIE', sortId: 'b2-01-a1-anatomie' },
    categories: [
      { id: 'valeur', label: 'Valeur en euros' },
      { id: 'ambigu', label: 'Ambigu en l’état' },
    ],
    cards: [
      {
        id: 'ca-2025',
        label: 'CA HT 2025 : 1 150 000 €',
        category: 'valeur',
        justification: 'montant en euros : « combien ? »',
      },
      {
        id: 'inflation',
        label: 'Inflation : « 4,9 »',
        category: 'ambigu',
        justification: 'ni unité, ni période, ni source',
      },
    ],
  },
};
