export const HYPOTHESES = {
  'automatiser-avec-ia': [
    'regle-verifiable',
    'place-du-doute',
    'consigne-cachee',
  ],
  'audit-seo-diy': ['peu-montree', 'mal-placee', 'peu-choisie'],
  'prouver-son-code-avec-une-ia': [
    'exemple-attendu',
    'rouge-d-abord',
    'sortie-montree',
  ],
  'prompt-grand-public': [
    'expert',
    'tout-dire',
    'tu-es-sur',
    'exigences',
    'pourboire',
    'reflechis',
  ],
  'prompt-decideurs': [
    'exigences',
    'expert',
    'tout-dire',
    'pourboire',
    'tu-es-sur',
    'reflechis',
  ],
  'prompt-developpeurs': [
    'fini-quand',
    'contexte',
    'questions',
    'approches',
    'tests-ecrits',
  ],
  'ia-contredit-ia-decideurs': [
    'ordre-des-offres',
    'longueur',
    'revoir',
    'fait-par-fait',
    'avis',
  ],
  'ia-contredit-ia-developpeurs': [
    'se-relire',
    'resultat-des-tests',
    'relectrice',
    'ordre',
    'piste',
  ],
} as const satisfies Readonly<Record<string, readonly string[]>>;

export type QuestionServie =
  (typeof HYPOTHESES)[keyof typeof HYPOTHESES][number];

export const QUESTIONS_SERVIES: readonly QuestionServie[] = [
  ...new Set(Object.values(HYPOTHESES).flat()),
];

const PAR_FORMATION: ReadonlyMap<string, readonly QuestionServie[]> = new Map(
  Object.entries(HYPOTHESES),
);

export function questionsDe(formation: string): readonly QuestionServie[] {
  return PAR_FORMATION.get(formation) ?? [];
}
