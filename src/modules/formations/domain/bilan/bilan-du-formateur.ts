import { pourcentageAffiche } from '../../../../common/domain/nombres/ecriture-francaise';
import type { ResultatQuestion } from '../contrats/resultats';
import { enonceDe, type Enonces } from '../cours/diffusion/Enonces';

export interface LigneDuBilan {
  readonly questionId: string;
  readonly enonce: string;
  readonly reussite: string;
  readonly erreurs: string | null;
}

export interface BilanDuFormateur {
  readonly lignes: readonly LigneDuBilan[];
  readonly sansReponse: readonly LigneDuBilan[];
}

function reussiteDe({ type, part, repris }: ResultatQuestion): string {
  const reussite = pourcentageAffiche(part);
  if (type === 'feuille' || type === 'tableau' || type === 'classement') {
    return `${reussite} de réussite en moyenne`;
  }
  const auPremier = `${reussite} au premier essai`;
  return repris === 0 ? auPremier : `${auPremier}, ${repris} repris`;
}

function erreursDe({ total, correctes }: ResultatQuestion): string | null {
  const trompes = total - correctes;
  if (trompes === 0) {
    return null;
  }
  return trompes === 1
    ? '1 étudiant s’y est trompé'
    : `${trompes} étudiants s’y sont trompés`;
}

export function bilanDuFormateur(
  questions: readonly ResultatQuestion[],
  enonces: Enonces,
): BilanDuFormateur {
  const socle = ({ questionId }: ResultatQuestion) => ({
    questionId,
    enonce: enonceDe(enonces, questionId),
  });
  return {
    lignes: questions
      .filter(({ total }) => total > 0)
      .sort((premiere, seconde) => premiere.part - seconde.part)
      .map((question) => ({
        ...socle(question),
        reussite: reussiteDe(question),
        erreurs: erreursDe(question),
      })),
    sansReponse: questions
      .filter(({ total }) => total === 0)
      .map((question) => ({
        ...socle(question),
        reussite: 'Sans réponse',
        erreurs: null,
      })),
  };
}
