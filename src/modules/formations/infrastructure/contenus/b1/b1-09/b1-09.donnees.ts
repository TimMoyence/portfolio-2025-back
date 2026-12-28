import type { ConfusionId } from '../../../../domain/cours/banque/confusions';
import type { ConceptId } from '../../../../domain/cours/banque/concepts';
import type { AuMoinsUnModifiable } from '../../../../../../common/domain/objets/au-moins-un';
import { auMillionieme } from '../../../../../../common/domain/nombres/arrondi';
import { DEUX_DECIMALES } from '../../briques';
import * as feuilles from '../../feuilles';
import { tableauDAmortissement } from '../../exercices/amortissement';
import { DONNEES_FICTIVES } from '../b1-01/b1-01.donnees';

export const CONCEPTS_DU_COURS = [
  'annuites',
  'tableau-d-amortissement',
  'cout-du-credit',
  'tableur',
] as const satisfies readonly ConceptId[];

export const ANNUITE_POUR_AMORTISSEMENT =
  'annuite-confondue-avec-amortissement' satisfies ConfusionId;
export const CAPITAL_INITIAL =
  'interets-sur-capital-initial' satisfies ConfusionId;
export const TOTAL_REMBOURSE =
  'cout-credit-confondu-avec-total-rembourse' satisfies ConfusionId;
export const TAUX = 'coefficient-confondu-avec-taux' satisfies ConfusionId;
export const MONTANT_ET_TAUX =
  'valeur-confondue-avec-taux' satisfies ConfusionId;
export const MEME_TAUX = 'reciproque-meme-taux' satisfies ConfusionId;
export const NOMBRE_DE_TERMES = 'nombre-de-termes-decale' satisfies ConfusionId;
export const PERIODES = 'bases-incompatibles' satisfies ConfusionId;
export const DERNIER_TERME = 'terme-pris-pour-somme' satisfies ConfusionId;
export const SENS = 'sens-de-variation' satisfies ConfusionId;
export const NON_FIGEE = 'reference-relative-non-figee' satisfies ConfusionId;

const EMPRUNT = 18000;
const TAUX_DE_L_EMPRUNT = 0.04;
const ANNUITE = 4958.82;
const ANNEES = 4;
const DERNIERE_LIGNE = ANNEES + 1;

const LIGNES = tableauDAmortissement(
  EMPRUNT,
  TAUX_DE_L_EMPRUNT,
  ANNUITE,
  ANNEES,
  auMillionieme,
);
const surLesAnnees = (
  valeur: (ligne: (typeof LIGNES)[number]) => number,
  premiere: number,
): AuMoinsUnModifiable<number> =>
  feuilles.termes(
    (annee) => auMillionieme(valeur(LIGNES[annee - 1])),
    premiere,
    ANNEES,
  );

export const FORMULE_DES_INTERETS = '=B2*$H$1';
export const FORMULE_DE_L_AMORTISSEMENT = '=E2-C2';
export const FORMULE_DU_RESTE = '=B2-D2';
export const FORMULE_DU_REPORT = '=F2';

const CELLULES_DU_TABLEAU = {
  A1: 'Année',
  B1: 'Capital dû au début (€)',
  B2: String(EMPRUNT),
  C1: 'Intérêts (€)',
  D1: 'Amortissement (€)',
  E1: 'Annuité (€)',
  F1: 'Capital dû à la fin (€)',
  G1: 'Taux annuel',
  H1: feuilles.avecVirgule(TAUX_DE_L_EMPRUNT, 2),
  ...feuilles.colonneDeValeurs(
    'A',
    feuilles.termes(feuilles.rangIdentique, 1, ANNEES),
  ),
  ...feuilles.colonneDeValeurs(
    'E',
    feuilles.termes(() => feuilles.avecVirgule(ANNUITE, 2), 1, ANNEES),
  ),
};

const ATTENDUS_DU_TABLEAU: AuMoinsUnModifiable<feuilles.AttenduDeFeuille> = [
  ...feuilles.colonneRecopiee(
    {
      colonne: 'C',
      premiereLigne: 2,
      formule: FORMULE_DES_INTERETS,
      piegesDuModele: [
        [
          auMillionieme(ANNUITE * TAUX_DE_L_EMPRUNT),
          ANNUITE_POUR_AMORTISSEMENT,
        ],
      ],
      piegesDeLaRecopie: [
        [EMPRUNT * TAUX_DE_L_EMPRUNT, CAPITAL_INITIAL],
        [0, NON_FIGEE],
      ],
    },
    surLesAnnees(({ interets }) => interets, 1),
  ),
  ...feuilles.colonneRecopiee(
    { colonne: 'B', premiereLigne: 3, formule: FORMULE_DU_REPORT },
    surLesAnnees(({ capital }) => capital, 2),
  ),
  ...feuilles.colonneRecopiee(
    {
      colonne: 'D',
      premiereLigne: 2,
      formule: FORMULE_DE_L_AMORTISSEMENT,
      piegesDuModele: [[ANNUITE, ANNUITE_POUR_AMORTISSEMENT]],
      piegesDeLaRecopie: [[ANNUITE, ANNUITE_POUR_AMORTISSEMENT]],
    },
    surLesAnnees(({ amortissement }) => amortissement, 1),
  ),
  ...feuilles.colonneRecopiee(
    {
      colonne: 'F',
      premiereLigne: 2,
      formule: FORMULE_DU_RESTE,
      tolerance: DEUX_DECIMALES,
      piegesDuModele: [[EMPRUNT - ANNUITE, ANNUITE_POUR_AMORTISSEMENT]],
      piegesDuRang: (rang) => [
        [
          auMillionieme(LIGNES[rang].capital - ANNUITE),
          ANNUITE_POUR_AMORTISSEMENT,
        ],
      ],
    },
    surLesAnnees(({ capital, amortissement }) => capital - amortissement, 1),
  ),
];

export const FEUILLE_DU_TABLEAU = {
  attendus: ATTENDUS_DU_TABLEAU,
  plan: {
    id: 'b1-09-a3-tableur-emprunt',
    intitule: 'Exercice 2 — Le tableau d’amortissement au tableur',
    lignes: DERNIERE_LIGNE,
    colonnes: 8,
    cellules: CELLULES_DU_TABLEAU,
    verrouillees: Object.keys(CELLULES_DU_TABLEAU),
    consignes: [
      `18 000 € à 4 % par an, remboursés en 4 annuités de 4 958,82 €. ${DONNEES_FICTIVES}`,
      'En C2, les intérêts, avec le taux en H1. En D2, l’amortissement. En F2, le capital dû à la fin.',
      'En B3, une formule reprend le capital dû à la fin de l’année 1.',
      `Recopiez les trois formules de la ligne 2 jusqu’à la ligne ${DERNIERE_LIGNE} : ${feuilles.gesteDeRecopie(['C2', 'D2', 'F2'], DERNIERE_LIGNE)}.`,
      `Recopiez B3 jusqu’en B${DERNIERE_LIGNE} : ${feuilles.gesteDeRecopie(['B3'], DERNIERE_LIGNE)}.`,
      'Contrôlez F5 : la dette doit être soldée, aux arrondis près.',
    ],
  },
};
