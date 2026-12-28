import { Injectable } from '@nestjs/common';
import {
  avecLaRelanceDuPiege,
  retourEtudiant,
  seReprend,
} from '../../../domain/cours/correction/RetourEtudiant';
import {
  verdictRevele,
  verdictServiDe,
} from '../../../domain/cours/diffusion/EcranServi';
import {
  PremiereReponseAbsenteError,
  ReponseDejaJusteError,
  SecondEssaiDejaEnvoyeError,
  SecondEssaiImpossibleError,
  VerdictRetenuError,
} from '../../../domain/errors/FormationErrors';
import type {
  SubmitAnswerCommand,
  SubmitAnswerResult,
} from '../../dto/SubmitAnswer.command';
import { EnregistrementDeReponse } from '../EnregistrementDeReponse';
import {
  assertQuestionOuverte,
  noterLaSaisie,
  questionFermee,
  solutionDuPoste,
} from './question-fermee';

@Injectable()
export class SecondEssaiUseCase extends EnregistrementDeReponse {
  async execute(command: SubmitAnswerCommand): Promise<SubmitAnswerResult> {
    const { session, cours } = await this.participation.ouverte(command);
    const question = questionFermee(session, command.questionId);
    if (!verdictRevele(session, cours, question)) {
      throw new VerdictRetenuError();
    }
    assertQuestionOuverte(session, cours, question);

    const premiere = await this.reponseGardee(command);
    if (premiere === undefined) {
      throw new PremiereReponseAbsenteError();
    }
    if (premiere.correcte) {
      throw new ReponseDejaJusteError();
    }
    if (premiere.secondEssai !== null) {
      throw new SecondEssaiDejaEnvoyeError();
    }
    const solution = solutionDuPoste(session, premiere.seed, question.id);
    if (!seReprend(question, solution)) {
      throw new SecondEssaiImpossibleError();
    }

    const { valeur, verdict } = noterLaSaisie(
      question,
      solution,
      command.valeur,
    );
    const secondEssai = { valeur, ...verdict };
    const garde = await this.answers.garderSecondEssai(
      command.participantId,
      command.questionId,
      secondEssai,
    );
    if (!garde) {
      throw new SecondEssaiDejaEnvoyeError();
    }
    this.participation.signalerActivite(command.sessionId);

    return {
      ...avecLaRelanceDuPiege(
        session,
        cours,
        { ...premiere, valeur },
        verdictServiDe(session, cours, question, verdict),
      ),
      ...retourEtudiant(session, cours, { ...premiere, secondEssai }),
    };
  }
}
