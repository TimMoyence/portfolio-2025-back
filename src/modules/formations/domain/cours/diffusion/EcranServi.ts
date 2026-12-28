import type { QuestionDeBareme } from '../../notation/Bareme';
import type { Cours, Ecran } from '../../contrats/cours';
import type { GradingResult } from '../../notation/GradingCore';
import {
  detailsLisibles,
  phraseDeConfusion,
  type DetailLisible,
} from '../banque/confusions';
import type { AnswerRecord } from '../../reponses/IAnswers.repository';
import { correctionsDe, ecranCorrigePar } from '../correction/Corrections';
import { REGLE_DE_NOTATION } from '../../notation/RegleDeNotation';
import { estReservee, questionsDe } from '../structure/Cours';
import type {
  ExplicationDeCorrection,
  PieceJointeReservee,
} from '../structure/Cours';
import { ecranDeProduction } from '../evaluation/ProductionSoumise';
import type { PilotageEcran, VotePhase } from '../../contrats/pilotage';
import {
  EcranNonServiError,
  PhaseFermeeError,
  PieceJointeIntrouvableError,
  PieceJointeRetenueError,
  TypeDeQuestionError,
} from '../../errors/FormationErrors';
import type { FreeRange, PacingMode } from '../../seance/etat/PacingMode';
import type { SessionState } from '../../seance/etat/SessionState';

export interface DiffusionDeSeance {
  readonly etat: SessionState;
  readonly modeRythme: PacingMode;
  readonly ecranCourant: number;
  readonly intervalleLibre: FreeRange | null;
}

export type SeancePilotee = DiffusionDeSeance & {
  readonly pilotageEcrans: Readonly<Record<string, PilotageEcran>>;
};

export function ecranRevele(pilotage: PilotageEcran | undefined): boolean {
  return pilotage?.revele === true;
}

export function pilotageServi(
  seance: Pick<SeancePilotee, 'etat' | 'pilotageEcrans'>,
  screenId: string,
): PilotageEcran | undefined {
  const pilotage = seance.pilotageEcrans[screenId];
  return seance.etat === 'terminee' ? { ...pilotage, revele: true } : pilotage;
}

export function sourceRevelee(
  seance: Pick<SeancePilotee, 'etat' | 'pilotageEcrans'>,
  source: string,
): boolean {
  return ecranRevele(pilotageServi(seance, source));
}

export function explicationsRevelees(
  ecran: Ecran,
  pilotage: PilotageEcran | undefined,
): readonly ExplicationDeCorrection[] {
  const explications = ecran.correctionSurPlace?.explications ?? [];
  return ecranRevele(pilotage)
    ? explications
    : explications.slice(0, pilotage?.explicationsDevoilees ?? 0);
}

export function questionCorrigee(
  pilotage: Readonly<Record<string, PilotageEcran>>,
  ecran: Ecran,
  questionId: string,
): boolean {
  return explicationsRevelees(ecran, pilotage[ecran.id]).some(
    (explication) => explication.reference === questionId,
  );
}

export function phaseDuVote(pilotage: PilotageEcran | undefined): VotePhase {
  return pilotage?.phase ?? 'question-1';
}

export interface VerdictServi {
  readonly correcte: boolean | null;
  readonly misconception: string | null;
  readonly libelleConfusion: string | null;
}

interface NotationServie extends VerdictServi {
  readonly score: number | null;
  readonly details: readonly DetailLisible[] | null;
}

const VERDICT_RETENU: VerdictServi = {
  correcte: null,
  misconception: null,
  libelleConfusion: null,
};

export function verdictRevele(
  seance: Pick<SeancePilotee, 'etat' | 'pilotageEcrans'>,
  cours: Pick<Cours, 'gabarit' | 'ecrans'>,
  question: QuestionDeBareme | null,
): boolean {
  const situee = question !== null && 'ecranId' in question ? question : null;
  if (cours.gabarit !== 'epreuve' && situee?.ouverture === undefined) {
    return true;
  }
  if (situee === null) {
    return seance.etat === 'terminee';
  }
  const ecran = ecranParId(cours, situee.ecranId);
  return (
    ecranRevele(pilotageServi(seance, situee.ecranId)) ||
    (cours.gabarit === 'epreuve' &&
      ecran !== undefined &&
      questionCorrigee(seance.pilotageEcrans, ecran, situee.id))
  );
}

export function retenuJusquALaCorrection(
  seance: Pick<SeancePilotee, 'etat' | 'modeRythme' | 'pilotageEcrans'>,
  cours: Pick<Cours, 'gabarit' | 'ecrans'>,
  rang: number,
): boolean {
  if (cours.gabarit !== 'epreuve' || seance.modeRythme !== 'libre') {
    return false;
  }
  const notes = cours.ecrans.filter((ecran) => questionsDe(ecran).length > 0);
  const dernier = notes.at(-1);
  return (
    dernier !== undefined &&
    rang > cours.ecrans.indexOf(dernier) &&
    !notes.every(({ id }) => sourceRevelee(seance, id))
  );
}

export function verdictServiDe(
  seance: Pick<SeancePilotee, 'etat' | 'pilotageEcrans'>,
  cours: Pick<Cours, 'gabarit' | 'ecrans'>,
  question: QuestionDeBareme | null,
  verdict: GradingResult,
): VerdictServi {
  if (!verdictRevele(seance, cours, question)) {
    return VERDICT_RETENU;
  }
  return {
    correcte: verdict.correcte,
    misconception: verdict.misconception,
    libelleConfusion: phraseDeConfusion(verdict.misconception),
  };
}

export function notationServieDe(
  seance: Pick<SeancePilotee, 'etat' | 'pilotageEcrans'>,
  cours: Pick<Cours, 'gabarit' | 'ecrans'>,
  question: QuestionDeBareme | null,
  notation: Pick<
    AnswerRecord,
    'correcte' | 'misconception' | 'score' | 'details'
  >,
): NotationServie {
  const verdict = verdictServiDe(seance, cours, question, notation);
  const retenu = verdict.correcte === null;
  return {
    ...verdict,
    score: retenu ? null : notation.score,
    details:
      retenu || notation.details === null
        ? null
        : detailsLisibles(notation.details),
  };
}

export function dernierEcranServi(
  seance: DiffusionDeSeance,
  total: number,
): number {
  if (seance.etat === 'terminee') {
    return total - 1;
  }
  if (seance.modeRythme === 'libre') {
    return seance.intervalleLibre === null
      ? total - 1
      : seance.intervalleLibre.dernier;
  }
  return seance.ecranCourant;
}

export function ecranServi(
  seance: DiffusionDeSeance,
  rang: number,
  total: number = Number.MAX_SAFE_INTEGER,
): boolean {
  return rang >= 0 && rang <= dernierEcranServi(seance, total);
}

export function assertEcranServi(
  seance: DiffusionDeSeance,
  rang: number,
  screenId: string,
  total: number = Number.MAX_SAFE_INTEGER,
): void {
  if (!ecranServi(seance, rang, total)) {
    throw new EcranNonServiError(screenId);
  }
}

export interface CibleDuCours<T> {
  readonly valeur: T | null;
  readonly id: string;
  readonly rang: (valeur: T) => number;
}

export function absenteDuCours(
  nature: string,
): (id: string) => TypeDeQuestionError {
  return (id) => new TypeDeQuestionError(id, `n’est pas ${nature} de ce cours`);
}

export function cibleServie<T>(
  seance: DiffusionDeSeance,
  cours: Cours,
  cible: CibleDuCours<T>,
  absente: (id: string) => Error,
): T {
  if (cible.valeur === null) {
    throw absente(cible.id);
  }
  const rang = cible.rang(cible.valeur);
  assertEcranServi(
    seance,
    rang,
    idDeLEcranAuRang(cours, rang, cible.id),
    cours.ecrans.length,
  );
  return cible.valeur;
}

export function idDeLEcranAuRang(
  cours: Cours,
  rang: number,
  repli: string,
): string {
  return cours.ecrans[rang]?.id ?? repli;
}

function planEtRang<P>(
  cours: Cours,
  planId: string,
  planDe: (ecran: Ecran) => P | null,
): { readonly plan: P; readonly rang: number } | null {
  const production = ecranDeProduction(cours, planId);
  if (production === null) {
    return null;
  }
  const plan = planDe(production.ecran);
  return plan === null ? null : { plan, rang: production.rang };
}

export function planServi<P>(
  seance: DiffusionDeSeance,
  cours: Cours,
  planId: string,
  planDe: (ecran: Ecran) => P | null,
  nature: string,
): P {
  return cibleServie(
    seance,
    cours,
    {
      valeur: planEtRang(cours, planId, planDe),
      id: planId,
      rang: ({ rang }) => rang,
    },
    absenteDuCours(nature),
  ).plan;
}

export function etayageAtteint(pilotage: PilotageEcran | undefined): number {
  return Math.max(pilotage?.etayageAtteint ?? 0, pilotage?.etayage ?? 0);
}

export function correctionProjetee(
  seance: SeancePilotee,
  cours: Cours,
  screenId: string,
): boolean {
  const correctionAtteinte =
    seance.modeRythme === 'pilote' &&
    correctionsDe(cours, screenId).some((rang) => rang <= seance.ecranCourant);
  const pilotage = seance.pilotageEcrans[screenId];
  const corrigeParEtapes = cours.ecrans.some(
    (ecran) => ecran.id === screenId && ecran.brique === 'fp-worked',
  );
  return (
    correctionAtteinte ||
    ecranRevele(pilotage) ||
    (!corrigeParEtapes && etayageAtteint(pilotage) > 0)
  );
}

export function assertCorrectionNonProjetee(
  seance: SeancePilotee,
  cours: Cours,
  screenId: string,
): void {
  if (correctionProjetee(seance, cours, screenId)) {
    throw new PhaseFermeeError(screenId);
  }
}

export function pieceJointeServieAuPoste(
  seance: SeancePilotee,
  cours: Cours,
  screenId: string,
): PieceJointeReservee {
  const ecran = cibleServie(
    seance,
    cours,
    {
      valeur: ecranParId(cours, screenId) ?? null,
      id: screenId,
      rang: (servi) => cours.ecrans.indexOf(servi),
    },
    (id) => new PieceJointeIntrouvableError(id),
  );
  const revele = (source: string): boolean => sourceRevelee(seance, source);
  const source = ecranCorrigePar(ecran);
  if (source !== null && !revele(source)) {
    throw new EcranNonServiError(screenId);
  }
  const { pieceJointe } = ecran;
  if (pieceJointe === undefined || !estReservee(pieceJointe)) {
    throw new PieceJointeIntrouvableError(screenId);
  }
  if (!pieceJointe.reprend.every(revele)) {
    throw new PieceJointeRetenueError(screenId);
  }
  return pieceJointe;
}

export function ecranParId<E extends { readonly id: string } = Ecran>(
  cours: { readonly ecrans: readonly E[] },
  screenId: string,
): E | undefined {
  return cours.ecrans.find((ecran) => ecran.id === screenId);
}

export function rangDeLEcran(
  cours: { readonly ecrans: readonly { readonly id: string }[] },
  screenId: string,
): number {
  return cours.ecrans.findIndex((ecran) => ecran.id === screenId);
}

export function seuilDe(ecran: Ecran): number | null {
  if (questionsDe(ecran).length === 0) {
    return null;
  }
  return (
    ('seuil' in ecran ? ecran.seuil : undefined) ??
    REGLE_DE_NOTATION.seuilQuestionProbleme
  );
}

export function rangDeLaQuestion(cours: Cours, questionId: string): number {
  return cours.ecrans.findIndex((ecran) =>
    questionsDe(ecran).some((question) => question.id === questionId),
  );
}

export function activitesDeLEcran(ecran: Ecran): readonly string[] {
  switch (ecran.brique) {
    case 'fp-worked':
      if (ecran.proprietes.pilote === true) {
        return [];
      }
      return ecran.proprietes.exemple.etapes.map(
        (etape) => `${ecran.proprietes.exemple.id}:${etape.id}`,
      );
    case 'fp-recall':
      return ecran.delaiMs > 0 ? [`${ecran.question.id}:rappel`] : [];
    case 'fp-story':
      return reflexionDuRecit(ecran);
    case 'fp-pro':
      return (ecran.proprietes.questionsLibres ?? []).map(({ id }) => id);
    default:
      return [];
  }
}

function reflexionDuRecit(
  ecran: Extract<Ecran, { readonly brique: 'fp-story' }>,
): readonly string[] {
  const presentation = ecran.proprietes.presentation;
  if (presentation?.renderer !== 'reflection') {
    return [];
  }
  return [presentation.props.promptData.id];
}

export function activitesLibres(
  cours: Cours,
): ReadonlyMap<string, readonly string[]> {
  const admises = new Map<string, readonly string[]>();
  for (const ecran of cours.ecrans) {
    const activites = activitesDeLEcran(ecran);
    if (activites.length > 0) {
      admises.set(ecran.id, activites);
    }
  }
  return admises;
}
