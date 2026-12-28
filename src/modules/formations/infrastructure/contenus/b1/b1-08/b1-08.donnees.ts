import type { ConfusionId } from '../../../../domain/cours/banque/confusions';
import { auMillionieme } from '../../../../../../common/domain/nombres/arrondi';
import * as statistiques from '../../../../../../common/domain/nombres/statistiques';
import type { AuMoinsUnModifiable } from '../../../../../../common/domain/objets/au-moins-un';
import type { ConceptId } from '../../../../domain/cours/banque/concepts';
import * as moteur from '../../briques';
import * as feuilles from '../../feuilles';
import { DONNEES_FICTIVES } from '../b1-01/b1-01.donnees';

export const CONCEPTS_DU_COURS = [
  'interets-composes',
  'valeur-actuelle',
  'annuites',
  'suite-geometrique',
  'somme-de-termes',
  'tableur',
] as const satisfies readonly ConceptId[];

export const INTERETS_SIMPLES =
  'interets-simples-au-lieu-de-composes' satisfies ConfusionId;
export const TAUX = 'coefficient-confondu-avec-taux' satisfies ConfusionId;
export const TAUX_ADDITIONNES =
  'taux-successifs-additionnes' satisfies ConfusionId;
export const TAUX_DIVISE = 'taux-moyen-arithmetique' satisfies ConfusionId;
export const RANG = 'rang-decale' satisfies ConfusionId;
export const SEUIL = 'seuil-mal-arrondi' satisfies ConfusionId;
export const ANNEE = 'rang-confondu-avec-annee' satisfies ConfusionId;
export const ACTUALISATION_INVERSEE =
  'actualisation-inversee' satisfies ConfusionId;
export const MEME_TAUX = 'reciproque-meme-taux' satisfies ConfusionId;
export const DATES_DIFFERENTES = 'bases-incompatibles' satisfies ConfusionId;
export const SANS_INTERETS = 'versements-sans-interets' satisfies ConfusionId;
export const TOUTE_LA_DUREE =
  'versements-places-toute-la-duree' satisfies ConfusionId;
export const NOMBRE_DE_TERMES = 'nombre-de-termes-decale' satisfies ConfusionId;
export const DERNIER_TERME = 'terme-pris-pour-somme' satisfies ConfusionId;
export const NATURE = 'nature-de-suite-confondue' satisfies ConfusionId;
export const NON_FIGEE = 'reference-relative-non-figee' satisfies ConfusionId;

const VERSEMENT = 1500;
const TAUX_DU_PLAN = 0.03;
const VERSEMENTS = 6;
const DERNIERE_LIGNE = VERSEMENTS + 1;

const total = (versements: number): number =>
  auMillionieme(
    statistiques.somme(
      feuilles.termes(
        (duree) =>
          statistiques.croissanceComposee(VERSEMENT, TAUX_DU_PLAN, duree - 1),
        1,
        versements,
      ),
    ),
  );
const interets = (versements: number): number =>
  auMillionieme(total(versements) - versements * VERSEMENT);

export const FORMULE_DU_TOTAL = '=B2*(1+$F$1)+$H$1';
export const FORMULE_DES_INTERETS = '=B3-A3*$H$1';

const CELLULES_DU_PLAN = {
  A1: 'Versement n°',
  B1: 'Total (€)',
  C1: 'Intérêts gagnés (€)',
  E1: 'Taux annuel',
  F1: feuilles.avecVirgule(TAUX_DU_PLAN, 2),
  G1: 'Versement (€)',
  H1: String(VERSEMENT),
  ...feuilles.colonneDeValeurs(
    'A',
    feuilles.termes(feuilles.rangIdentique, 1, VERSEMENTS),
  ),
};

const ATTENDUS_DU_PLAN: AuMoinsUnModifiable<feuilles.AttenduDeFeuille> = [
  moteur.attendu('B2', '=H1', VERSEMENT, 'references'),
  ...feuilles.colonneRecopiee(
    {
      colonne: 'B',
      premiereLigne: 3,
      formule: FORMULE_DU_TOTAL,
      piegesDuModele: [[2 * VERSEMENT, SANS_INTERETS]],
      piegesDeLaRecopie: [[total(2), NON_FIGEE]],
    },
    feuilles.termes(total, 2, VERSEMENTS),
  ),
  ...feuilles.colonneRecopiee(
    {
      colonne: 'C',
      premiereLigne: 3,
      formule: FORMULE_DES_INTERETS,
      piegesDuModele: [[total(2) - VERSEMENT, NOMBRE_DE_TERMES]],
      piegesDuRang: (rang) => [[total(rang + 2), NON_FIGEE]],
    },
    feuilles.termes(interets, 2, VERSEMENTS),
  ),
];

export const FEUILLE_DU_PLAN = {
  attendus: ATTENDUS_DU_PLAN,
  plan: {
    id: 'b1-08-a4-tableur-plan',
    intitule: 'Exercice 3 — Le plan d’épargne au tableur',
    lignes: DERNIERE_LIGNE,
    colonnes: 8,
    cellules: CELLULES_DU_PLAN,
    verrouillees: Object.keys(CELLULES_DU_PLAN),
    consignes: [
      `Inès verse 1 500 € chaque 1er janvier, six fois, à 3 % par an, à intérêts composés. La colonne B donne le total juste après chaque versement. ${DONNEES_FICTIVES}`,
      'En B2, reprenez le versement (H1).',
      `En B3, calculez le total suivant avec B2, F1 et H1. Recopiez jusqu’en B${DERNIERE_LIGNE} : ${feuilles.gesteDeRecopie(['B3'], DERNIERE_LIGNE)}.`,
      `En C3, calculez les intérêts : le total, moins l’argent versé. Recopiez jusqu’en C${DERNIERE_LIGNE} : ${feuilles.gesteDeRecopie(['C3'], DERNIERE_LIGNE)}.`,
      'Utilisez F1 et H1, jamais leurs valeurs.',
    ],
  },
};
