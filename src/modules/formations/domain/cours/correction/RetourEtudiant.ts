import type { Cours, Ecran } from '../../contrats/cours';
import type { Bareme, BaremeQuestionV2 } from '../../contrats/bareme';
import {
  questionDuBareme,
  solutionFor,
  type QuestionDeBareme,
} from '../../notation/Bareme';
import { matchesSolution, type Solution } from '../../notation/GradingCore';
import { estUneProduction } from '../../reponses/ValeurReponse';
import type { AnswerRecord } from '../../reponses/IAnswers.repository';
import { phraseEtudiante } from '../banque/confusions';
import {
  ecranDEnigmes,
  tentativesRestantes,
  type ProgressionDEnigme,
} from '../defis/Enigmes';
import {
  correctionProjetee,
  ecranParId,
  questionCorrigee,
  rangDeLaQuestion,
  verdictRevele,
  type SeancePilotee,
} from '../diffusion/EcranServi';
import { SOUMISSIONS_MAX_PAR_PRODUCTION } from '../evaluation/ProductionSoumise';
import { questionsDe } from '../structure/Cours';
import { tirerEnDetail } from '../tirage/Tirage';
import { bonneReponseDe } from './BonneReponse';

export interface CorrectionDuPoste {
  readonly calcul: string | null;
  readonly bonneReponse: string | null;
  readonly lecon: string | null;
}

export interface RetourEtudiant extends CorrectionDuPoste {
  readonly indice: string | null;
  readonly secondEssaiOuvert: boolean;
}

export type ReponseRecue = Pick<
  AnswerRecord,
  | 'questionId'
  | 'seed'
  | 'valeur'
  | 'correcte'
  | 'misconception'
  | 'secondEssai'
  | 'soumissions'
  | 'confusionReprise'
> & { readonly enigme?: ProgressionDEnigme };

type SeanceNotee = SeancePilotee & { readonly bareme: Bareme };

export type EtatDeLaReponse = 'retenue' | 'ouverte' | 'corrigee';

const PHRASE_COMMUNE =
  'Relisez la question : que cherche-t-on, et avec quelles données ?';

const SANS_CORRECTION: CorrectionDuPoste = {
  calcul: null,
  bonneReponse: null,
  lecon: null,
};

const PIEGES_POUR_SE_REPRENDRE = 2;

function ecranDeLaQuestion(
  cours: Cours,
  questionId: string,
): Ecran | undefined {
  return cours.ecrans[rangDeLaQuestion(cours, questionId)];
}

export function seReprend(
  question: Pick<QuestionDeBareme, 'type'>,
  solution: Solution | null,
): boolean {
  return (
    question.type === 'numeric' ||
    (question.type === 'vote' &&
      (solution?.pieges.length ?? 0) >= PIEGES_POUR_SE_REPRENDRE)
  );
}

export function reponseAcquise(recue: ReponseRecue): boolean {
  return (
    recue.correcte ||
    recue.secondEssai?.correcte === true ||
    recue.enigme?.resolue === true
  );
}

type QuestionSituee = Pick<BaremeQuestionV2, 'id' | 'type' | 'ecranId'>;

function questionSituee(
  seance: SeanceNotee,
  cours: Cours,
  questionId: string,
): QuestionSituee | null {
  const notee = questionDuBareme(seance.bareme, questionId, cours);
  if (notee !== null) {
    return notee;
  }
  const ecran = ecranDeLaQuestion(cours, questionId);
  const question =
    ecran && questionsDe(ecran).find(({ id }) => id === questionId);
  return ecran && question
    ? { id: questionId, type: question.type, ecranId: ecran.id }
    : null;
}

function resteUnEnvoi(
  seance: SeanceNotee,
  cours: Cours,
  question: QuestionSituee,
  recue: ReponseRecue,
): boolean {
  switch (question.type) {
    case 'vote':
    case 'numeric':
      return (
        recue.secondEssai === null &&
        seReprend(
          question,
          solutionFor(seance.bareme, recue.seed, recue.questionId),
        )
      );
    case 'feuille':
    case 'tableau':
      return recue.soumissions < SOUMISSIONS_MAX_PAR_PRODUCTION;
    case 'enigme': {
      const ecran = ecranParId(cours, question.ecranId);
      const cible =
        ecran?.brique === 'fp-escape'
          ? ecranDEnigmes(cours, ecran.proprietes.parcours.id)
          : null;
      return (
        cible !== null &&
        tentativesRestantes(cible, recue.enigme?.tentatives ?? 0) > 0
      );
    }
    case 'classement':
      return false;
  }
}

function saisieFermee(
  seance: SeanceNotee,
  cours: Cours,
  question: QuestionSituee,
): boolean {
  const ecran = ecranParId(cours, question.ecranId);
  return (
    seance.etat === 'terminee' ||
    correctionProjetee(seance, cours, question.ecranId) ||
    (ecran !== undefined &&
      questionCorrigee(seance.pilotageEcrans, ecran, question.id))
  );
}

export function etatDeLaReponse(
  seance: SeanceNotee,
  cours: Cours,
  recue: ReponseRecue,
): EtatDeLaReponse {
  if (
    !verdictRevele(
      seance,
      cours,
      questionDuBareme(seance.bareme, recue.questionId, cours),
    )
  ) {
    return 'retenue';
  }
  const question = questionSituee(seance, cours, recue.questionId);
  return question !== null &&
    !reponseAcquise(recue) &&
    !saisieFermee(seance, cours, question) &&
    resteUnEnvoi(seance, cours, question, recue)
    ? 'ouverte'
    : 'corrigee';
}

function questionARelancer(
  seance: Pick<SeanceNotee, 'bareme'>,
  cours: Cours,
  questionId: string,
): QuestionDeBareme | null {
  const question = questionDuBareme(seance.bareme, questionId, cours);
  return question?.type === 'vote' || question?.type === 'numeric'
    ? question
    : null;
}

function relanceDuPiege(
  seance: Pick<SeanceNotee, 'bareme'>,
  cours: Cours,
  recue: Pick<ReponseRecue, 'valeur' | 'questionId' | 'seed'>,
): string | null {
  const { valeur, questionId, seed } = recue;
  const question = questionARelancer(seance, cours, questionId);
  if (question === null) {
    return null;
  }
  const pieges = solutionFor(seance.bareme, seed, questionId)?.pieges ?? [];
  const rang = estUneProduction(valeur)
    ? -1
    : pieges.findIndex((piege) =>
        matchesSolution(valeur, piege.valeur, question.tolerance),
      );
  const indices = new Map(Object.entries(tirerEnDetail(cours, seed).indices));
  return indices.get(questionId)?.[rang] ?? null;
}

export function avecLaRelanceDuPiege<
  V extends { readonly libelleConfusion: string | null },
>(
  seance: Pick<SeanceNotee, 'bareme'>,
  cours: Cours,
  recue: Pick<ReponseRecue, 'valeur' | 'questionId' | 'seed'>,
  verdict: V,
): V {
  return verdict.libelleConfusion === null
    ? verdict
    : {
        ...verdict,
        libelleConfusion:
          relanceDuPiege(seance, cours, recue) ?? verdict.libelleConfusion,
      };
}

function indiceDe(
  seance: SeanceNotee,
  cours: Cours,
  recue: ReponseRecue,
): string | null {
  const { questionId, misconception } = recue;
  const question = questionARelancer(seance, cours, questionId);
  if (question === null) {
    return null;
  }
  return (
    relanceDuPiege(seance, cours, recue) ??
    (misconception === null ? null : phraseEtudiante(misconception)) ??
    PHRASE_COMMUNE
  );
}

export function ecranDeLaLecon(
  remediations: Readonly<Record<string, string | undefined>>,
  confusion: string | null,
): string | null {
  return confusion !== null && Object.hasOwn(remediations, confusion)
    ? (remediations[confusion] ?? null)
    : null;
}

function leconDe(cours: Cours, recue: ReponseRecue): string | null {
  const confusion =
    recue.misconception ??
    recue.secondEssai?.misconception ??
    recue.confusionReprise;
  const ecranId = ecranDeLaLecon(cours.remediations, confusion);
  return ecranId === null ? null : (ecranParId(cours, ecranId)?.titre ?? null);
}

const PRODUCTIONS_EXPLIQUEES_PAR_MORCEAUX: readonly Ecran['brique'][] = [
  'fp-sheet',
  'fp-table-build',
  'fp-cardsort',
];

function calculDe(
  ecran: Ecran | undefined,
  questionId: string,
  parMorceaux: boolean,
): string | null {
  const explications = ecran?.correctionSurPlace?.explications ?? [];
  const entiere = explications.find(
    ({ reference }) => reference === questionId,
  );
  if (entiere) {
    return entiere.texte;
  }
  return parMorceaux && explications.length > 0
    ? explications
        .map(({ reference, texte }) => `${reference} : ${texte}`)
        .join('\n')
    : null;
}

function correctionDuPoste(
  cours: Cours,
  recue: ReponseRecue,
): CorrectionDuPoste {
  const ecran = ecranDeLaQuestion(cours, recue.questionId);
  const parMorceaux =
    ecran !== undefined &&
    PRODUCTIONS_EXPLIQUEES_PAR_MORCEAUX.includes(ecran.brique);
  const calcul = calculDe(ecran, recue.questionId, parMorceaux);
  return {
    calcul,
    bonneReponse:
      parMorceaux && calcul !== null
        ? null
        : bonneReponseDe(cours, ecran, recue),
    lecon: leconDe(cours, recue),
  };
}

export function retourEtudiant(
  seance: SeanceNotee,
  cours: Cours,
  recue: ReponseRecue,
): RetourEtudiant {
  const etat = etatDeLaReponse(seance, cours, recue);
  const indice = etat === 'ouverte' ? indiceDe(seance, cours, recue) : null;
  return {
    indice,
    secondEssaiOuvert: indice !== null,
    ...(etat === 'corrigee'
      ? correctionDuPoste(cours, recue)
      : SANS_CORRECTION),
  };
}

export function correctionServieAuPoste(
  seance: SeanceNotee,
  cours: Cours,
  recue: ReponseRecue,
): CorrectionDuPoste {
  const { calcul, bonneReponse, lecon } = retourEtudiant(seance, cours, recue);
  return { calcul, bonneReponse, lecon };
}
