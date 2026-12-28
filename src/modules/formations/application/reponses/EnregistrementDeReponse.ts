import { Inject } from '@nestjs/common';
import type {
  AnswerRecord,
  CreateAnswerInput,
  IAnswersRepository,
} from '../../domain/reponses/IAnswers.repository';
import type { IMasteryRepository } from '../../domain/progression/IMastery.repository';
import { ANSWERS_REPOSITORY, MASTERY_REPOSITORY } from '../../domain/token';
import { ParticipationEnSeance } from '../participants/ParticipationEnSeance';

export abstract class EnregistrementDeReponse {
  constructor(
    protected readonly participation: ParticipationEnSeance,
    @Inject(ANSWERS_REPOSITORY)
    protected readonly answers: IAnswersRepository,
    @Inject(MASTERY_REPOSITORY)
    protected readonly mastery: IMasteryRepository,
  ) {}

  protected async enregistrerPremiereReponse(
    reponse: CreateAnswerInput,
    studentKey: string,
  ): Promise<void> {
    await this.answers.create(reponse);
    await this.mastery.enregistrerTentative({
      studentKey,
      concept: reponse.concept,
      reussi: reponse.correcte,
    });
  }

  protected async reponseGardee(cible: {
    readonly sessionId: string;
    readonly participantId: string;
    readonly questionId: string;
  }): Promise<AnswerRecord | undefined> {
    const reponses = await this.answers.listerDuParticipant(
      cible.sessionId,
      cible.participantId,
    );
    return reponses.find(({ questionId }) => questionId === cible.questionId);
  }
}

export const PREMIER_ENVOI = {
  secondEssai: null,
  soumissions: 1,
  confusionReprise: null,
} as const;
