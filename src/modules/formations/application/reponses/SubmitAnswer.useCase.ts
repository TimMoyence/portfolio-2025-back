import { Injectable } from '@nestjs/common';
import {
  avecLaRelanceDuPiege,
  retourEtudiant,
} from '../../domain/cours/correction/RetourEtudiant';
import { verdictServiDe } from '../../domain/cours/diffusion/EcranServi';
import { AnswerAlreadySubmittedError } from '../../domain/errors/FormationErrors';
import type { CreateAnswerInput } from '../../domain/reponses/IAnswers.repository';
import {
  EnregistrementDeReponse,
  PREMIER_ENVOI,
} from './EnregistrementDeReponse';
import {
  assertQuestionOuverte,
  noterLaSaisie,
  questionFermee,
  solutionDuPoste,
} from './second-essai/question-fermee';
import type {
  SubmitAnswerCommand,
  SubmitAnswerResult,
} from '../dto/SubmitAnswer.command';

@Injectable()
export class SubmitAnswerUseCase extends EnregistrementDeReponse {
  async execute(command: SubmitAnswerCommand): Promise<SubmitAnswerResult> {
    const { session, cours } = await this.participation.ouverte(command);
    const { seed, studentKey } = await this.participation.participant(command);

    const deja = await this.answers.existsFor(
      command.participantId,
      command.questionId,
    );
    if (deja) {
      throw new AnswerAlreadySubmittedError(command.questionId);
    }

    const question = questionFermee(session, command.questionId);
    assertQuestionOuverte(session, cours, question);
    const { valeur, verdict } = noterLaSaisie(
      question,
      solutionDuPoste(session, seed, command.questionId),
      command.valeur,
    );

    const reponse: CreateAnswerInput = {
      sessionId: command.sessionId,
      participantId: command.participantId,
      questionId: command.questionId,
      concept: question.concept,
      valeur,
      seed,
      correcte: verdict.correcte,
      misconception: verdict.misconception,
      dureeMs: command.dureeMs,
    };
    await this.enregistrerPremiereReponse(reponse, studentKey);
    this.participation.signalerActivite(command.sessionId);

    return {
      ...avecLaRelanceDuPiege(
        session,
        cours,
        reponse,
        verdictServiDe(session, cours, question, verdict),
      ),
      ...retourEtudiant(session, cours, { ...reponse, ...PREMIER_ENVOI }),
    };
  }
}
