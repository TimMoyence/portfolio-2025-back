import { auMillionieme } from '../../../../../../common/domain/nombres/arrondi';
import {
  croissanceComposee,
  somme,
} from '../../../../../../common/domain/nombres/statistiques';
import type { AuMoinsUnModifiable } from '../../../../../../common/domain/objets/au-moins-un';
import type { ConceptId } from '../../../../domain/cours/banque/concepts';
import type { ConfusionId } from '../../../../domain/cours/banque/confusions';
import * as moteur from '../../briques';
import {
  avecVirgule,
  colonneDeValeurs,
  colonneRecopiee,
  gesteDeRecopie,
  rangIdentique,
  termes,
  type AttenduDeFeuille,
} from '../../feuilles';
import { DONNEES_FICTIVES } from '../b1-01/b1-01.donnees';

export const CONCEPTS_DU_COURS = [
  'algorithme-de-seuil',
  'somme-de-termes',
  'suite-arithmetique',
  'suite-geometrique',
  'tableur',
] as const satisfies readonly ConceptId[];

export const SEUIL = 'seuil-mal-arrondi' satisfies ConfusionId;
export const RANG = 'rang-decale' satisfies ConfusionId;
export const ANNEE = 'rang-confondu-avec-annee' satisfies ConfusionId;
export const BORNE = 'borne-stricte-large' satisfies ConfusionId;
export const TAUX = 'coefficient-confondu-avec-taux' satisfies ConfusionId;
export const TAUX_ADDITIONNES =
  'taux-successifs-additionnes' satisfies ConfusionId;
export const NATURE = 'nature-de-suite-confondue' satisfies ConfusionId;
export const SENS = 'sens-de-variation' satisfies ConfusionId;
export const DERNIER_TERME = 'terme-pris-pour-somme' satisfies ConfusionId;
export const NOMBRE_DE_TERMES = 'nombre-de-termes-decale' satisfies ConfusionId;
export const CONDITION = 'condition-tant-que-inversee' satisfies ConfusionId;
export const NON_FIGEE = 'reference-relative-non-figee' satisfies ConfusionId;

const PREMIER_LOYER = 9000;
const TAUX_DU_LOYER = 0.04;
const ANNEES_DU_BAIL = 8;
const DERNIERE_LIGNE = ANNEES_DU_BAIL + 1;

const loyer = (annee: number): number =>
  auMillionieme(croissanceComposee(PREMIER_LOYER, TAUX_DU_LOYER, annee - 1));
const cumulDesLoyers = (annee: number): number =>
  auMillionieme(somme(termes(loyer, 1, annee)));

export const FORMULE_DU_LOYER = '=B2*(1+$F$1)';
export const FORMULE_DU_CUMUL = '=C2+B3';

const CELLULES_DU_BAIL = {
  A1: 'Année du bail',
  B1: 'Loyer (€)',
  B2: String(PREMIER_LOYER),
  C1: 'Cumul (€)',
  E1: 'Taux annuel',
  F1: avecVirgule(TAUX_DU_LOYER, 2),
  ...colonneDeValeurs('A', termes(rangIdentique, 1, ANNEES_DU_BAIL)),
};

const ATTENDUS_DU_BAIL: AuMoinsUnModifiable<AttenduDeFeuille> = [
  ...colonneRecopiee(
    {
      colonne: 'B',
      premiereLigne: 3,
      formule: FORMULE_DU_LOYER,
      piegesDuModele: [[PREMIER_LOYER * TAUX_DU_LOYER, TAUX]],
      piegesDeLaRecopie: [[loyer(2), NON_FIGEE]],
    },
    termes(loyer, 2, ANNEES_DU_BAIL),
  ),
  moteur.attendu('C2', '=B2', PREMIER_LOYER, 'references'),
  ...colonneRecopiee(
    {
      colonne: 'C',
      premiereLigne: 3,
      formule: FORMULE_DU_CUMUL,
      piegesDuModele: [[loyer(2), DERNIER_TERME]],
      piegesDuRang: (rang) => [[loyer(rang + 2), DERNIER_TERME]],
    },
    termes(cumulDesLoyers, 2, ANNEES_DU_BAIL),
  ),
];

export const FEUILLE_DU_BAIL = {
  attendus: ATTENDUS_DU_BAIL,
  plan: {
    id: 'b1-07-a3-tableur-bail',
    intitule: 'Exercice 2 — Les loyers d’Angers au tableur',
    lignes: DERNIERE_LIGNE,
    colonnes: 6,
    cellules: CELLULES_DU_BAIL,
    verrouillees: Object.keys(CELLULES_DU_BAIL),
    consignes: [
      `Le loyer de la boutique d’Angers est de 9 000 € la première année, puis augmente de 4 % par an. ${DONNEES_FICTIVES}`,
      `En B3, calculez le loyer de l’année 2 à partir de B2 et du taux (F1). Recopiez jusqu’en B${DERNIERE_LIGNE} : ${gesteDeRecopie(['B3'], DERNIERE_LIGNE)}.`,
      'En C2, reprenez avec une formule le loyer de l’année 1 : c’est le premier cumul.',
      `En C3, calculez le total payé en deux ans, à partir du cumul de l’année 1. Recopiez jusqu’en C${DERNIERE_LIGNE} : ${gesteDeRecopie(['C3'], DERNIERE_LIGNE)}.`,
      'Le taux ne s’écrit pas dans la formule : utilisez F1.',
    ],
  },
};
