import type { ContenuAPublier } from '../../../../src/modules/formations/domain/cours/stockage/CoursStocke';
import {
  buildContenuPubliable,
  buildEcranDeBrique,
  buildPieceJointeReservee,
} from '../cours/ecrans-stockes.factory';
import {
  buildNumeriqueStockee,
  buildVoteStocke,
} from '../cours/questions-stockees.factory';

export const COURS_RETIRE = {
  slug: 'b3-01-donnee-brute-decision',
  question: 'b3-01-a1-part-du-ca',
  ecranDeLaQuestion: 'B3-01-A1-01-EXERCICE',
  ecranDuClasseur: 'B3-01-A1-02-REPRISE',
  nomDuClasseur: 'B3-01_reprise_acte_2.xlsx',
  concept: 'ia-analyste',
  libelleDuConcept: 'IA analyste de données',
} as const;

export function buildContenuB3Retire(): ContenuAPublier {
  const { slug, question, ecranDeLaQuestion, ecranDuClasseur, concept } =
    COURS_RETIRE;
  const concepts = [concept];
  return buildContenuPubliable(
    [
      buildEcranDeBrique('fp-numeric', {
        screenId: ecranDeLaQuestion,
        concepts,
        proprietes: {
          questions: [buildNumeriqueStockee({ id: question, concept })],
          seuil: 0.6,
        },
      }),
      buildEcranDeBrique('fp-vote', {
        screenId: ecranDuClasseur,
        proprietes: {
          modalite: 'solo',
          questions: [buildVoteStocke({ id: 'b3-01-a1-vote' })],
          pieceJointe: buildPieceJointeReservee({
            reprend: [ecranDeLaQuestion],
          }),
        },
      }),
    ],
    {
      slug,
      titre: 'De la donnée brute à la décision',
      niveau: 'B3',
      gabarit: 'b3',
      concepts,
    },
  );
}
