import { DomainValidationError } from '../../../../../common/domain/errors/DomainValidationError';
import type { Cours } from '../../../domain/contrats/cours';
import { assertQuestionNonCorrigee } from '../../../domain/cours/correction/CorrectionSurPlace';
import {
  absenteDuCours,
  assertCorrectionNonProjetee,
  cibleServie,
  ecranParId,
  idDeLEcranAuRang,
  rangDeLaQuestion,
} from '../../../domain/cours/diffusion/EcranServi';
import { assertPhaseOuverte } from '../../../domain/cours/diffusion/PilotageEcrans';
import { lireNombreSaisi } from '../../../domain/cours/formule/Formule';
import { SaisieNonNumeriqueError } from '../../../domain/errors/FormationErrors';
import { gradeAnswer } from '../../../domain/notation/AnswerGrading';
import {
  estValeurConnue,
  findQuestion,
  solutionFor,
  type QuestionDeBareme,
} from '../../../domain/notation/Bareme';
import {
  NE_SAIT_PAS,
  type AnswerValue,
  type GradingResult,
  type Solution,
} from '../../../domain/notation/GradingCore';
import type { SessionRecord } from '../../../domain/seance/acces/ISessions.repository';

const TYPES_A_ROUTE_PROPRE: readonly string[] = [
  'feuille',
  'tableau',
  'classement',
  'enigme',
];

export function questionFermee(
  session: SessionRecord,
  questionId: string,
): QuestionDeBareme {
  const question = findQuestion(session.bareme, questionId);
  if (!question) {
    throw new DomainValidationError(
      `Question absente du bareme: ${questionId}`,
    );
  }
  if (TYPES_A_ROUTE_PROPRE.includes(question.type)) {
    throw new DomainValidationError(
      `La question ${questionId} de type ${question.type} passe par sa propre route`,
    );
  }
  return question;
}

export function assertQuestionOuverte(
  session: SessionRecord,
  cours: Cours,
  question: QuestionDeBareme,
): void {
  const rangEcran =
    'rangEcran' in question
      ? question.rangEcran
      : rangDeLaQuestion(cours, question.id);
  const ecranId =
    'ecranId' in question
      ? question.ecranId
      : idDeLEcranAuRang(cours, rangEcran, question.id);
  cibleServie(
    session,
    cours,
    { valeur: question, id: ecranId, rang: () => rangEcran },
    absenteDuCours('une question'),
  );
  assertPhaseOuverte(session.pilotageEcrans, { ...question, ecranId });
  assertQuestionNonCorrigee(
    session.pilotageEcrans,
    ecranParId(cours, ecranId),
    question.id,
  );
  assertCorrectionNonProjetee(session, cours, ecranId);
}

export function solutionDuPoste(
  session: SessionRecord,
  seed: number,
  questionId: string,
): Solution {
  const solution = solutionFor(session.bareme, seed, questionId);
  if (!solution) {
    throw new DomainValidationError(
      `Aucune solution du tirage de ce participant pour ${questionId}`,
    );
  }
  return solution;
}

export function noterLaSaisie(
  question: QuestionDeBareme,
  solution: Solution,
  saisie: AnswerValue,
): { readonly valeur: AnswerValue; readonly verdict: GradingResult } {
  if (question.type === 'vote' && !estValeurConnue(solution, saisie)) {
    throw new DomainValidationError(
      `Valeur hors des options connues pour ${question.id}`,
    );
  }
  const valeur =
    question.type === 'numeric' &&
    typeof saisie === 'string' &&
    saisie !== NE_SAIT_PAS
      ? lireNombreSaisi(saisie)
      : saisie;
  if (valeur === null) {
    throw new SaisieNonNumeriqueError(question.id);
  }
  return { valeur, verdict: gradeAnswer(valeur, solution, question.tolerance) };
}
