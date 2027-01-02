import { longueurDeTexte } from '../../../../common/domain/texte/formats/longueur-de-texte';

export const POINTS_DU_CONSTAT = [
  'https',
  'titre',
  'telephone',
  'mobile',
  'description',
  'vitesse',
  'titre_principal',
] as const;

export type PointDuConstat = (typeof POINTS_DU_CONSTAT)[number];

export const VERDICTS_DU_CONSTAT = ['defaut', 'a_garder'] as const;

export interface PointMesure {
  readonly point: PointDuConstat;
  readonly verdict: (typeof VERDICTS_DU_CONSTAT)[number];
  readonly millisecondes?: number;
}

export interface Constat {
  readonly nom: string;
  readonly constats: readonly PointMesure[];
}

export interface MesuresDePage {
  readonly https: boolean;
  readonly titre: string;
  readonly telephone: boolean;
  readonly mobile: boolean;
  readonly description: boolean;
  readonly titrePrincipal: boolean;
  readonly reponseMs: number;
}

const POINTS_RENDUS = 3;
const TITRE_MIN = 15;
const REPONSE_MAX_MS = 1000;
const ORDRE_A_GARDER: readonly PointDuConstat[] = [
  'vitesse',
  ...POINTS_DU_CONSTAT.filter((point) => point !== 'vitesse'),
];

export function constater(mesures: MesuresDePage): readonly PointMesure[] {
  const bon: Readonly<Record<PointDuConstat, boolean>> = {
    https: mesures.https,
    titre: longueurDeTexte(mesures.titre) >= TITRE_MIN,
    telephone: mesures.telephone,
    mobile: mesures.mobile,
    description: mesures.description,
    vitesse: mesures.reponseMs <= REPONSE_MAX_MS,
    titre_principal: mesures.titrePrincipal,
  };
  return [
    ...POINTS_DU_CONSTAT.filter((point) => !bon[point]),
    ...ORDRE_A_GARDER.filter((point) => bon[point]),
  ]
    .slice(0, POINTS_RENDUS)
    .map((point) => ({
      point,
      verdict: bon[point] ? 'a_garder' : 'defaut',
      ...(point === 'vitesse' ? { millisecondes: mesures.reponseMs } : {}),
    }));
}
