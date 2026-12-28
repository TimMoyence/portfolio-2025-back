import { Inject, Injectable } from '@nestjs/common';
import {
  etatDeLaReponse,
  reponseAcquise,
  retourEtudiant,
  type ReponseRecue,
} from '../../domain/cours/correction/RetourEtudiant';
import type { Cours } from '../../domain/contrats/cours';
import { progressionDesLignes } from '../../domain/cours/defis/Enigmes';
import {
  ecranServi,
  phaseDuVote,
} from '../../domain/cours/diffusion/EcranServi';
import {
  enonceDe,
  enoncesDe,
  type Enonces,
} from '../../domain/cours/diffusion/Enonces';
import type { QuestionDeBareme } from '../../domain/notation/Bareme';
import {
  EcranNonServiError,
  SeanceEffaceeError,
  SessionNotFoundError,
} from '../../domain/errors/FormationErrors';
import type { IEscapeRepository } from '../../domain/progression/IEscape.repository';
import type { IRappelsServisRepository } from '../../domain/progression/IRappelsServis.repository';
import type { IAnswersRepository } from '../../domain/reponses/IAnswers.repository';
import type { SessionRecord } from '../../domain/seance/acces/ISessions.repository';
import {
  ANSWERS_REPOSITORY,
  ESCAPE_REPOSITORY,
  IMPRIMERIE_DU_BILAN,
  RAPPELS_SERVIS_REPOSITORY,
} from '../../domain/token';
import {
  ParticipationEnSeance,
  type CibleDuParticipant,
} from '../participants/ParticipationEnSeance';
import type { BilanEtudiant, QuestionDuBilan } from './bilan-etudiant';
import type { IImprimerieDuBilan } from './IImprimerieDuBilan.port';

const REPRIS = 'repris au second essai';
const CORRECTION_A_VENIR = 'Correction à venir';

type Rubrique = Exclude<keyof BilanEtudiant, 'cours'>;

interface QuestionRangee {
  readonly rubrique: Rubrique;
  readonly question: QuestionDuBilan;
}

@Injectable()
export class BilanEtudiantUseCase {
  constructor(
    private readonly participation: ParticipationEnSeance,
    @Inject(ANSWERS_REPOSITORY)
    private readonly answers: IAnswersRepository,
    @Inject(ESCAPE_REPOSITORY)
    private readonly escape: IEscapeRepository,
    @Inject(RAPPELS_SERVIS_REPOSITORY)
    private readonly rappels: IRappelsServisRepository,
    @Inject(IMPRIMERIE_DU_BILAN)
    private readonly imprimerie: IImprimerieDuBilan,
  ) {}

  async execute(demande: CibleDuParticipant): Promise<BilanEtudiant> {
    const { session, participant, cours } = await this.contexte(demande);
    const total = cours.ecrans.length;
    if (!session.dernierEcranServi && !ecranServi(session, total - 1, total)) {
      throw new EcranNonServiError(cours.ecrans[total - 1].id);
    }

    const { sessionId, participantId } = demande;
    const [reponses, lignes, rappels] = await Promise.all([
      this.answers.listerDuParticipant(sessionId, participantId),
      this.escape.listerProgressionDuParticipant(participantId),
      this.rappels.listerDuParticipant(participantId),
    ]);
    const progressions = progressionDesLignes(lignes);
    const tires = new Set(rappels.map(({ questionId }) => questionId));
    const enonces = enoncesDe(cours, participant.seed);

    const rangees = session.bareme.questions.flatMap((question) => {
      const reponse = reponses.find(
        ({ questionId }) => questionId === question.id,
      );
      if (reponse === undefined) {
        return jamaisPosee(session, question, tires)
          ? []
          : [sansReponse(question.id, enonces)];
      }
      const enigme = progressions.find(
        ({ enigmeId }) => enigmeId === question.id,
      );
      return [ranger(session, cours, { ...reponse, enigme }, enonces)];
    });
    const dansLaRubrique = (voulue: Rubrique): readonly QuestionDuBilan[] =>
      rangees
        .filter(({ rubrique }) => rubrique === voulue)
        .map(({ question }) => question);
    return {
      cours: cours.titre,
      acquis: dansLaRubrique('acquis'),
      aRevoir: dansLaRubrique('aRevoir'),
      aVenir: dansLaRubrique('aVenir'),
      sansReponse: dansLaRubrique('sansReponse'),
    };
  }

  async telecharger(demande: CibleDuParticipant): Promise<Buffer> {
    return this.imprimerie.imprimerLeBilan(await this.execute(demande));
  }

  private async contexte(
    demande: CibleDuParticipant,
  ): ReturnType<ParticipationEnSeance['contexte']> {
    try {
      return await this.participation.contexte(demande);
    } catch (erreur) {
      if (erreur instanceof SessionNotFoundError) {
        throw new SeanceEffaceeError();
      }
      throw erreur;
    }
  }
}

function jamaisPosee(
  { pilotageEcrans }: SessionRecord,
  question: QuestionDeBareme,
  tires: ReadonlySet<string>,
): boolean {
  return (
    'ecranId' in question &&
    ((question.origine === 'banque' && !tires.has(question.id)) ||
      (question.ouverture === 'jumelle' &&
        phaseDuVote(pilotageEcrans[question.ecranId]) !== 'question-2'))
  );
}

function sansReponse(questionId: string, enonces: Enonces): QuestionRangee {
  return {
    rubrique: 'sansReponse',
    question: {
      questionId,
      enonce: enonceDe(enonces, questionId),
      mention: null,
      aReprendre: false,
      calcul: null,
      bonneReponse: null,
      lecon: null,
    },
  };
}

function ranger(
  session: SessionRecord,
  cours: Cours,
  recue: ReponseRecue,
  enonces: Enonces,
): QuestionRangee {
  const etat = etatDeLaReponse(session, cours, recue);
  const { calcul, bonneReponse, lecon } = retourEtudiant(session, cours, recue);
  const question = {
    questionId: recue.questionId,
    enonce: enonceDe(enonces, recue.questionId),
    calcul,
    bonneReponse,
    lecon,
    aReprendre: etat === 'ouverte',
  };
  if (etat !== 'corrigee') {
    return {
      rubrique: 'aVenir',
      question: { ...question, mention: CORRECTION_A_VENIR },
    };
  }
  const repris = recue.secondEssai?.correcte === true;
  return {
    rubrique: reponseAcquise(recue) ? 'acquis' : 'aRevoir',
    question: { ...question, mention: repris ? REPRIS : null },
  };
}
