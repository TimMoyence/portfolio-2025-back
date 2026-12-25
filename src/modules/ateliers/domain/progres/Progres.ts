import { somme } from '../../../../common/domain/nombres/statistiques';
import { sansIndefinis } from '../../../../common/domain/objets/sans-indefinis';
import { ATELIERS } from '../contenus';
import { type QuestionServie, questionsDe } from './hypotheses';

export interface CasRefait {
  readonly formation: string;
  readonly question: QuestionServie;
  readonly avant: boolean;
  readonly apres: boolean;
}

export interface CompteDUneQuestion {
  readonly formation: string;
  readonly question: string;
  readonly essais: number;
  readonly avant: number;
  readonly apres: number;
}

export interface CompteDUnAtelier {
  readonly atelier: string;
  readonly corrections: number;
  readonly reussis: number;
  readonly aRevoir: number;
}

interface Progression {
  readonly casRefaits: number;
  readonly avant?: number;
  readonly apres?: number;
}

interface ProgresDUneQuestion extends Progression {
  readonly question: QuestionServie;
}

export interface ProgresDUneFormation extends Progression {
  readonly formation: string;
  readonly hypotheses: readonly ProgresDUneQuestion[];
  readonly atelier: {
    readonly corrections: number;
    readonly premier?: number;
    readonly refaire?: number;
  };
}

const CENT = 100;
const SUFFIXE_DU_REFAIRE = '-refaire';

export const FORMATIONS_GRATUITES: readonly string[] = [
  ...ATELIERS.keys(),
].filter((atelier) => !atelier.endsWith(SUFFIXE_DU_REFAIRE));

export function partEntiere(
  reussites: number,
  total: number,
): number | undefined {
  return total === 0 ? undefined : Math.round((reussites * CENT) / total);
}

function progressionDe(comptes: readonly CompteDUneQuestion[]): Progression {
  const casRefaits = somme(comptes.map(({ essais }) => essais));
  return sansIndefinis({
    casRefaits,
    avant: partEntiere(somme(comptes.map(({ avant }) => avant)), casRefaits),
    apres: partEntiere(somme(comptes.map(({ apres }) => apres)), casRefaits),
  });
}

function compteDe(
  ateliers: readonly CompteDUnAtelier[],
  id: string,
): CompteDUnAtelier {
  return (
    ateliers.find(({ atelier }) => atelier === id) ?? {
      atelier: id,
      corrections: 0,
      reussis: 0,
      aRevoir: 0,
    }
  );
}

const partReussie = ({
  reussis,
  aRevoir,
}: CompteDUnAtelier): number | undefined =>
  partEntiere(reussis, reussis + aRevoir);

export function progresDesFormations(
  questions: readonly CompteDUneQuestion[],
  ateliers: readonly CompteDUnAtelier[],
): readonly ProgresDUneFormation[] {
  return FORMATIONS_GRATUITES.map((formation) => {
    const parQuestion = questionsDe(formation).map((question) => ({
      question,
      comptes: questions.filter(
        (compte) =>
          compte.formation === formation && compte.question === question,
      ),
    }));
    const premier = compteDe(ateliers, formation);
    const refaire = compteDe(ateliers, `${formation}${SUFFIXE_DU_REFAIRE}`);
    return {
      formation,
      ...progressionDe(parQuestion.flatMap(({ comptes }) => comptes)),
      hypotheses: parQuestion.map(({ question, comptes }) => ({
        question,
        ...progressionDe(comptes),
      })),
      atelier: sansIndefinis({
        corrections: premier.corrections + refaire.corrections,
        premier: partReussie(premier),
        refaire: partReussie(refaire),
      }),
    };
  });
}
