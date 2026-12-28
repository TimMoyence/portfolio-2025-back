import { estAuMoinsUn } from '../../../../src/common/domain/objets/au-moins-un';
import type { Cours } from '../../../../src/modules/formations/domain/contrats/cours';
import type { ConfusionId } from '../../../../src/modules/formations/domain/cours/banque/confusions';
import {
  type EcranDeCoursBrut,
  lireCoursStocke,
} from '../../../../src/modules/formations/domain/cours/stockage/CoursStocke';
import {
  buildCoursDeBriques,
  buildEcranDeBrique,
  buildProprietesStockees,
} from '../cours/ecrans-stockes.factory';
import {
  buildNumeriqueStockee,
  buildVoteStocke,
} from '../cours/questions-stockees.factory';

type Pieges = Readonly<Partial<Record<ConfusionId, number>>>;

const VALEURS_CHIFFREES = {
  'b3-01-a2-ca-rennes-info': 8342,
  'b3-01-a2-ca-ouest': 77_850,
  'b3-01-a2-delai-strasbourg': 8,
  'b3-01-a2-retards': 99,
  'b3-01-a2-part-info-rennes': 27.2,
  'b3-01-a3-agences-sous-objectif': 3,
  'b3-01-a3-atteinte-rennes': 79,
  'b3-01-a3-evolution': 8.6,
  'b3-01-a3-ca-2026': 575_046,
  'b3-01-a3-marge-marseille': 26.9,
} as const;

type QuestionChiffree = keyof typeof VALEURS_CHIFFREES;

const MEILLEUR_TRIMESTRE = 'b3-01-a2-meilleur-trimestre';

export const VALEURS_DE_RELECTURE: Readonly<Record<string, number | string>> = {
  ...VALEURS_CHIFFREES,
  [MEILLEUR_TRIMESTRE]: 'T4 2025',
};

export const PIEGES_DE_RELECTURE: Readonly<Record<QuestionChiffree, Pieges>> = {
  'b3-01-a2-ca-rennes-info': { 'periode-mal-delimitee': 27_862 },
  'b3-01-a2-ca-ouest': { 'periode-mal-delimitee': 188_908 },
  'b3-01-a2-delai-strasbourg': {
    'jours-calendaires-pour-ouvres': 11,
    'bornes-comptees-dans-le-delai': 9,
  },
  'b3-01-a2-retards': {
    'jours-calendaires-pour-ouvres': 481,
    'bornes-comptees-dans-le-delai': 284,
  },
  'b3-01-a2-part-info-rennes': { 'pourcentage-du-mauvais-total': 1.5 },
  'b3-01-a3-agences-sous-objectif': { 'objectif-annuel-pour-cumul': 12 },
  'b3-01-a3-atteinte-rennes': { 'objectif-annuel-pour-cumul': 33.8 },
  'b3-01-a3-evolution': { 'evolution-sur-annee-pleine': -22.1 },
  'b3-01-a3-ca-2026': { 'periode-mal-delimitee': 1_313_125 },
  'b3-01-a3-marge-marseille': { 'marque-confondue-avec-marge': 36.9 },
};

function chiffree(id: QuestionChiffree) {
  const pieges = Object.entries(PIEGES_DE_RELECTURE[id]).map(
    ([confusion, valeur]) => ({ confusion: confusion as ConfusionId, valeur }),
  );
  if (!estAuMoinsUn(pieges)) {
    throw new Error(`aucun piège pour ${id}`);
  }
  return buildNumeriqueStockee({
    id,
    enonce: 'Relevez la valeur demandée dans le classeur.',
    solution: VALEURS_CHIFFREES[id],
    formePubliee: String(VALEURS_CHIFFREES[id]).replace('.', ','),
    pieges,
  });
}

function atelier(
  screenId: string,
  questions: readonly { readonly id: string }[],
): EcranDeCoursBrut {
  return buildEcranDeBrique('questionnaire', {
    screenId,
    proprietes: {
      ...buildProprietesStockees('questionnaire'),
      questions,
      correctionSurPlace: {
        explications: questions.map(({ id }) => ({
          reference: id,
          texte: 'La réponse expliquée.',
        })),
      },
    },
  });
}

export function buildCoursDeRelecture(): Cours {
  const screenId = 'B3-01-A2-03-COURS-CHERCHER-AGREGER';
  return lireCoursStocke(
    buildCoursDeBriques([
      buildEcranDeBrique('fp-story', {
        screenId,
        diffusion: 'catalogue',
        proprietes: {
          presentation: {
            version: 2,
            screenId,
            renderer: 'grid',
            props: {
              title: 'Chercher et agréger',
              items: [
                {
                  title: 'Un seuil de remise',
                  description: 'Le critère ">0,15" retient plus de 15 %.',
                },
              ],
            },
          },
        },
      }),
      atelier('B3-01-A2-04-ATELIER-RECHERCHE', [
        chiffree('b3-01-a2-ca-rennes-info'),
        chiffree('b3-01-a2-ca-ouest'),
      ]),
      atelier('B3-01-A2-07-ATELIER-DELAIS-MARGE', [
        chiffree('b3-01-a2-delai-strasbourg'),
        chiffree('b3-01-a2-retards'),
      ]),
      buildEcranDeBrique('fp-vote', {
        screenId: 'B3-01-A2-08-VOTE-NOUVELLES-LIGNES',
        titre: 'Vote : 200 lignes de plus',
      }),
      atelier('B3-01-A2-11-ATELIER-TCD', [
        chiffree('b3-01-a2-part-info-rennes'),
        buildVoteStocke({ id: MEILLEUR_TRIMESTRE }),
      ]),
      atelier('B3-01-A3-05-ATELIER-GRAPHIQUES', [
        chiffree('b3-01-a3-agences-sous-objectif'),
        chiffree('b3-01-a3-atteinte-rennes'),
      ]),
      atelier('B3-01-A3-09-ATELIER-DASHBOARD', [
        chiffree('b3-01-a3-evolution'),
        chiffree('b3-01-a3-ca-2026'),
        chiffree('b3-01-a3-marge-marseille'),
      ]),
    ]),
  );
}

export function buildCoursAuCahierDeRegles(): Cours {
  return lireCoursStocke(
    buildCoursDeBriques([
      buildEcranDeBrique('fp-vote', { screenId: 'B3-01-A2-01-VOTE-FAMILLE' }),
      buildEcranDeBrique('fp-pro', {
        screenId: 'B3-01-A3-12-CAHIER-DE-REGLES',
        proprietes: {
          ...buildProprietesStockees('fp-pro'),
          questionsLibres: ['regle-visualiser', 'regle-decider'].map(
            (regle) => ({
              id: `b3-01-a3-regles:${regle}`,
              question: 'Votre règle ?',
              placeholder: 'Avant, je…',
            }),
          ),
        },
      }),
    ]),
  );
}
