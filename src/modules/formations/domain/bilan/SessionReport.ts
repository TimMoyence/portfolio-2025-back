import {
  nombreAffiche,
  TOUTES_LES_DECIMALES,
} from '../../../../common/domain/nombres/ecriture-francaise';
import { moyenneOu } from '../../../../common/domain/nombres/statistiques';
import { libelleOuCle } from '../../../../common/domain/objets/libelle-ou-cle';
import type { QuestionDeBareme } from '../notation/Bareme';
import {
  questionsAAgreger,
  questionsNotees,
  solutionsDuTirage,
  solutionsIdentiques,
} from '../notation/Bareme';
import { libelleDeConcept } from '../cours/banque/concepts';
import { libelleLisible } from '../cours/banque/confusions';
import type { Cours, TypeQuestion } from '../contrats/cours';
import type { DetailProduction, ValeurProduction } from '../contrats/resultats';
import { activitesLibres } from '../cours/diffusion/EcranServi';
import {
  enonceDe,
  intitulesDe,
  type Enonces,
} from '../cours/diffusion/Enonces';
import { tirerEnDetail } from '../cours/tirage/Tirage';
import type { LibellesDesOptions } from '../cours/tirage/Tirage';
import type { AnswerRecord } from '../reponses/IAnswers.repository';
import type {
  ConceptFragile,
  RapportIncident,
  RapportParticipant,
  RapportQuestion,
  RapportReponseLibre,
  RapportSession,
} from './IFormationMailer.port';
import {
  estValeurDeContexte,
  type ValeurDeContexte,
} from '../participants/IncidentType';
import type { FreeResponseRecord } from '../reponses/IFreeResponses.repository';
import type { IncidentRecord } from '../participants/IIncidents.repository';
import type { ParticipantRecord } from '../participants/IParticipants.repository';
import type { SessionRecord } from '../seance/acces/ISessions.repository';
import { REGLE_DE_NOTATION } from '../notation/RegleDeNotation';
import { estNeSaitPas, partDesReponses } from './ResultatsSeance';
import { estUneProduction, texteDeValeur } from '../reponses/ValeurReponse';

const LIBELLE_NE_SAIT_PAS = 'Je ne sais pas';
const POINT_PAR_QUESTION_REPONDUE = 1;

export interface SessionReportInput {
  session: SessionRecord;
  cours: Cours | null;
  participants: readonly ParticipantRecord[];
  answers: readonly AnswerRecord[];
  incidents: readonly IncidentRecord[];
  reponsesLibres: readonly FreeResponseRecord[];
  avertir(message: string): void;
}

export function buildRapportSession(input: SessionReportInput): RapportSession {
  const notees = questionsNotees(input.session.bareme);
  const rangs = new Map(
    input.session.bareme.questions.map((question, rang) => [question.id, rang]),
  );
  const types = new Map(
    questionsAAgreger(input.session.bareme, input.cours).map((question) => [
      question.id,
      question.type,
    ]),
  );
  const rangDeLibre = rangsDesActivitesLibres(input.cours);
  const tiragesEnEchec: string[] = [];
  const intitules = input.cours === null ? {} : intitulesDe(input.cours);
  const textesDe = (graine: number): TextesDuTirage => {
    try {
      const { libelles, enonces } = textesDuTirage(input, graine);
      return { libelles, enonces: { ...intitules, ...enonces } };
    } catch (erreur) {
      tiragesEnEchec.push(nomDErreur(erreur));
      return { libelles: {}, enonces: intitules };
    }
  };

  const participants: readonly RapportParticipant[] = input.participants.map(
    (participant) => {
      return {
        prenom: participant.prenom,
        nom: participant.nom,
        email: participant.email,
        completion: completionDe(participant.id, input.answers, notees),
        reponses: reponsesDe(
          participant.id,
          input.answers,
          rangs,
          textesDe(participant.seed),
          types,
        ),
        reponsesLibres: reponsesLibresDe(
          participant.id,
          input,
          rangDeLibre,
          intitules,
        ),
        incidents: incidentsDe(participant.id, input.incidents),
      };
    },
  );
  signalerTiragesEnEchec(input, tiragesEnEchec);

  return {
    courseSlug: input.session.courseSlug,
    code: input.session.code,
    ouverteLe: input.session.ouverteLe,
    fermeeLe: input.session.fermeeLe ?? null,
    participants,
    conceptsFragiles: conceptsFragilesDe(input.answers),
  };
}

function incidentsDe(
  participantId: string,
  incidents: readonly IncidentRecord[],
): readonly RapportIncident[] {
  return incidents
    .filter((incident) => incident.participantId === participantId)
    .sort(
      (gauche, droite) =>
        gauche.horodatage.getTime() - droite.horodatage.getTime(),
    )
    .map((incident) => ({
      type: incident.type,
      horodatage: incident.horodatage.toISOString(),
      contexte: contexteScalaire(incident.contexte),
    }));
}

function contexteScalaire(
  contexte: Readonly<Record<string, unknown>> | null,
): Readonly<Record<string, ValeurDeContexte>> | null {
  if (contexte === null) {
    return null;
  }
  return Object.fromEntries(
    Object.entries(contexte).filter(
      (entree): entree is [string, ValeurDeContexte] =>
        estValeurDeContexte(entree[1]),
    ),
  );
}

function completionDe(
  participantId: string,
  reponses: readonly AnswerRecord[],
  notees: readonly QuestionDeBareme[],
): number {
  return moyenneOu(
    notees.map((question) =>
      reponses.some(
        (reponse) =>
          reponse.participantId === participantId &&
          reponse.questionId === question.id &&
          compteCommeReponse(reponse),
      )
        ? POINT_PAR_QUESTION_REPONDUE
        : REGLE_DE_NOTATION.pointsNonReponse,
    ),
    0,
  );
}

function compteCommeReponse(reponse: AnswerRecord): boolean {
  return (
    !estNeSaitPas(reponse.valeur) ||
    REGLE_DE_NOTATION.neSaitPasCompteCommeReponse
  );
}

function reponsesDe(
  participantId: string,
  reponses: readonly AnswerRecord[],
  rangs: ReadonlyMap<string, number>,
  { libelles, enonces }: TextesDuTirage,
  types: ReadonlyMap<string, TypeQuestion>,
): readonly RapportQuestion[] {
  const rangDe = (reponse: AnswerRecord): number =>
    rangs.get(reponse.questionId) ?? rangs.size;
  return reponses
    .filter((reponse) => reponse.participantId === participantId)
    .sort((premiere, seconde) => rangDe(premiere) - rangDe(seconde))
    .map((reponse) => ({
      questionId: reponse.questionId,
      enonce: enonceDe(enonces, reponse.questionId),
      concept: reponse.concept,
      type: types.get(reponse.questionId) ?? 'vote',
      score: reponse.score,
      valeur: texteDeValeur(reponse.valeur),
      reponse: reponseLisible(reponse, libelles),
      correcte: reponse.correcte,
      repris: reponse.secondEssai?.correcte === true,
      misconception: reponse.misconception,
      libelleConfusion: libelleLisible(reponse.misconception),
      dureeMs: reponse.dureeMs,
    }));
}

type RangDeLibre = (libre: FreeResponseRecord) => readonly [number, number];

function rangsDesActivitesLibres(cours: Cours | null): RangDeLibre {
  if (cours === null) {
    return () => [0, 0];
  }
  const libres = activitesLibres(cours);
  const rangDEcran = new Map(
    cours.ecrans.map((ecran, rang) => [ecran.id, rang]),
  );
  return (libre) => {
    const activites = libres.get(libre.screenId) ?? [];
    const rangDActivite = activites.indexOf(libre.activityId);
    return [
      rangDEcran.get(libre.screenId) ?? cours.ecrans.length,
      rangDActivite < 0 ? activites.length : rangDActivite,
    ];
  };
}

function reponsesLibresDe(
  participantId: string,
  input: SessionReportInput,
  rangDe: RangDeLibre,
  intitules: Enonces,
): readonly RapportReponseLibre[] {
  const comparer = (
    premiere: FreeResponseRecord,
    seconde: FreeResponseRecord,
  ): number => {
    const [ecranPremiere, activitePremiere] = rangDe(premiere);
    const [ecranSeconde, activiteSeconde] = rangDe(seconde);
    return ecranPremiere - ecranSeconde || activitePremiere - activiteSeconde;
  };
  return input.reponsesLibres
    .filter((libre) => libre.participantId === participantId)
    .sort(comparer)
    .map((libre) => ({
      screenId: libre.screenId,
      activityId: libre.activityId,
      enonce: enonceDe(intitules, libre.activityId),
      reponse: libre.response,
    }));
}

const LIBELLE_PAR_TYPE: Readonly<Record<ValeurProduction['type'], string>> = {
  feuille: 'Feuille',
  tableau: 'Tableau',
  classement: 'Classement',
};

const UNITE_PAR_TYPE: Readonly<Record<ValeurProduction['type'], string>> = {
  feuille: 'cellules justes',
  tableau: 'lignes justes',
  classement: 'cartes bien placées',
};

function productionLisible(
  valeur: ValeurProduction,
  details: readonly DetailProduction[] | null,
): string {
  const titre = LIBELLE_PAR_TYPE[valeur.type];
  if (estNeSaitPas(valeur) || details === null) {
    return `${titre} : ${LIBELLE_NE_SAIT_PAS.toLowerCase()}`;
  }
  const justes = details.filter((detail) => detail.juste).length;
  return `${titre} : ${justes}/${details.length} ${UNITE_PAR_TYPE[valeur.type]}`;
}

function reponseLisible(
  reponse: AnswerRecord,
  libelles: LibellesDesOptions,
): string {
  if (estUneProduction(reponse.valeur)) {
    return productionLisible(reponse.valeur, reponse.details);
  }
  if (estNeSaitPas(reponse.valeur)) {
    return LIBELLE_NE_SAIT_PAS;
  }
  if (typeof reponse.valeur === 'number') {
    return nombreAffiche(reponse.valeur, TOUTES_LES_DECIMALES);
  }
  return Object.hasOwn(libelles, reponse.questionId)
    ? libelleOuCle(libelles[reponse.questionId], reponse.valeur)
    : reponse.valeur;
}

interface TextesDuTirage {
  readonly libelles: LibellesDesOptions;
  readonly enonces: Enonces;
}

function textesDuTirage(
  input: SessionReportInput,
  graine: number,
): TextesDuTirage {
  if (input.cours === null) {
    return { libelles: {}, enonces: {} };
  }
  const stockees = solutionsDuTirage(input.session.bareme, graine);
  const { tirage, enonces } = tirerEnDetail(input.cours, graine);
  return solutionsIdentiques(tirage.solutions, stockees)
    ? { libelles: tirage.libellesOptions, enonces }
    : { libelles: {}, enonces: {} };
}

function signalerTiragesEnEchec(
  input: SessionReportInput,
  erreurs: readonly string[],
): void {
  if (erreurs.length === 0) {
    return;
  }
  input.avertir(
    `Libelles des options indisponibles pour ${erreurs.length} participant(s) de la seance ${input.session.id} (cours ${input.session.courseSlug}, ${[...new Set(erreurs)].join(', ')}) : leurs reponses gardent l identifiant de l option`,
  );
}

function nomDErreur(erreur: unknown): string {
  return erreur instanceof Error ? erreur.name : typeof erreur;
}

function conceptsFragilesDe(
  reponses: readonly AnswerRecord[],
): readonly ConceptFragile[] {
  const parConcept = new Map<string, AnswerRecord[]>();
  for (const reponse of reponses) {
    parConcept.set(reponse.concept, [
      ...(parConcept.get(reponse.concept) ?? []),
      reponse,
    ]);
  }
  return [...parConcept]
    .filter(
      ([, duConcept]) =>
        partDesReponses(duConcept) < REGLE_DE_NOTATION.seuilQuestionProbleme,
    )
    .map(([concept, duConcept]) => ({
      concept,
      libelle: libelleDeConcept(concept),
      effectif: new Set(
        duConcept
          .filter(({ correcte }) => !correcte)
          .map(({ participantId }) => participantId),
      ).size,
    }))
    .sort((gauche, droite) => droite.effectif - gauche.effectif);
}
