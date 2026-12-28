import { randomUUID } from 'node:crypto';
import {
  AnswerAlreadySubmittedError,
  ReponseIntrouvableError,
} from '../../../src/modules/formations/domain/errors/FormationErrors';
import type {
  AnswerRecord,
  IAnswersRepository,
} from '../../../src/modules/formations/domain/reponses/IAnswers.repository';

export function creerReponsesEnMemoire(): IAnswersRepository {
  const reponses: AnswerRecord[] = [];
  const rangDe = (participantId: string, questionId: string): number =>
    reponses.findIndex(
      (reponse) =>
        reponse.participantId === participantId &&
        reponse.questionId === questionId,
    );
  return {
    create: (input) => {
      if (rangDe(input.participantId, input.questionId) >= 0) {
        return Promise.reject(
          new AnswerAlreadySubmittedError(input.questionId),
        );
      }
      const reponse: AnswerRecord = {
        ...input,
        score: input.score ?? null,
        details: input.details ?? null,
        id: randomUUID(),
        soumisLe: new Date(),
        secondEssai: null,
        soumissions: 1,
        confusionReprise: null,
      };
      reponses.push(reponse);
      return Promise.resolve(reponse);
    },
    remplacer: (input, soumissionsMax) => {
      const rang = rangDe(input.participantId, input.questionId);
      if (rang < 0) {
        return Promise.reject(new ReponseIntrouvableError(input.questionId));
      }
      const precedente = reponses[rang];
      if (precedente.soumissions >= soumissionsMax) {
        return Promise.resolve(false);
      }
      reponses[rang] = {
        ...precedente,
        ...input,
        score: input.score ?? null,
        details: input.details ?? null,
        soumissions: precedente.soumissions + 1,
        confusionReprise:
          precedente.misconception ?? precedente.confusionReprise,
      };
      return Promise.resolve(true);
    },
    garderSecondEssai: (participantId, questionId, secondEssai) => {
      const rang = rangDe(participantId, questionId);
      if (rang < 0 || reponses[rang].secondEssai !== null) {
        return Promise.resolve(false);
      }
      reponses[rang] = { ...reponses[rang], secondEssai };
      return Promise.resolve(true);
    },
    garderConfusionReprise: (participantId, questionId, confusion) => {
      const rang = rangDe(participantId, questionId);
      if (rang >= 0) {
        reponses[rang] = {
          ...reponses[rang],
          confusionReprise: reponses[rang].confusionReprise ?? confusion,
        };
      }
      return Promise.resolve();
    },
    listerDuParticipant: (sessionId, participantId) =>
      Promise.resolve(
        reponses.filter(
          (reponse) =>
            reponse.sessionId === sessionId &&
            reponse.participantId === participantId,
        ),
      ),
    existsFor: (participantId, questionId) =>
      Promise.resolve(rangDe(participantId, questionId) >= 0),
    listBySession: (sessionId) =>
      Promise.resolve(
        reponses.filter((reponse) => reponse.sessionId === sessionId),
      ),
  };
}
