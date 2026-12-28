import { Injectable } from '@nestjs/common';
import type { ValeurProduction } from '../../domain/contrats/resultats';
import type { DetailLisible } from '../../domain/cours/banque/confusions';
import { questionDuBareme } from '../../domain/notation/Bareme';
import {
  confusionDominante,
  corrigerProduction,
  ecranDeProduction,
  normaliserProduction,
  SOUMISSIONS_MAX_PAR_PRODUCTION,
} from '../../domain/cours/evaluation/ProductionSoumise';
import {
  correctionServieAuPoste,
  type CorrectionDuPoste,
} from '../../domain/cours/correction/RetourEtudiant';
import {
  absenteDuCours,
  notationServieDe,
} from '../../domain/cours/diffusion/EcranServi';
import {
  AnswerAlreadySubmittedError,
  ReprisesEpuiseesError,
} from '../../domain/errors/FormationErrors';
import type { CreateAnswerInput } from '../../domain/reponses/IAnswers.repository';
import { EnregistrementDeReponse } from './EnregistrementDeReponse';

export interface SubmitProductionCommand {
  readonly sessionId: string;
  readonly participantId: string;
  readonly questionId: string;
  readonly valeur: ValeurProduction;
  readonly dureeMs: number;
}

export interface SubmitProductionResult extends CorrectionDuPoste {
  correcte: boolean | null;
  score: number | null;
  details: readonly DetailLisible[] | null;
  libelleConfusion: string | null;
}

@Injectable()
export class SubmitProductionUseCase extends EnregistrementDeReponse {
  async execute(
    command: SubmitProductionCommand,
  ): Promise<SubmitProductionResult> {
    const { session, cours, cible } =
      await this.participation.cibleOuverteAuxProductions(
        command.sessionId,
        { id: command.questionId, trouver: ecranDeProduction },
        absenteDuCours('une production'),
      );

    const valeur = normaliserProduction(cible, command.valeur);

    const reprise = await this.answers.existsFor(
      command.participantId,
      command.questionId,
    );
    if (reprise && !PRODUCTIONS_REPRENABLES.includes(cible.ecran.brique)) {
      throw new AnswerAlreadySubmittedError(command.questionId);
    }
    const participant = await this.participation.participant(command);

    const verdict = corrigerProduction(cible.question.corrige, valeur, cible);
    const confusion = confusionDominante(verdict.details);
    const reponse: CreateAnswerInput = {
      sessionId: session.id,
      participantId: command.participantId,
      questionId: command.questionId,
      concept: cible.question.concept,
      valeur,
      seed: participant.seed,
      correcte: verdict.correcte,
      misconception: confusion,
      score: verdict.score,
      details: verdict.details,
      dureeMs: command.dureeMs,
    };
    const precedente = reprise ? await this.reponseGardee(command) : undefined;
    await (reprise
      ? this.remplacer(reponse)
      : this.enregistrerPremiereReponse(reponse, participant.studentKey));
    this.participation.signalerActivite(command.sessionId);

    const { correcte, score, details, libelleConfusion } = notationServieDe(
      session,
      cours,
      questionDuBareme(session.bareme, command.questionId, cours),
      { ...verdict, misconception: confusion },
    );
    return {
      correcte,
      score,
      details,
      libelleConfusion,
      ...correctionServieAuPoste(session, cours, {
        ...reponse,
        secondEssai: null,
        soumissions: (precedente?.soumissions ?? 0) + 1,
        confusionReprise:
          precedente?.misconception ?? precedente?.confusionReprise ?? null,
      }),
    };
  }

  private async remplacer(reponse: CreateAnswerInput): Promise<void> {
    const remplacee = await this.answers.remplacer(
      reponse,
      SOUMISSIONS_MAX_PAR_PRODUCTION,
    );
    if (!remplacee) {
      throw new ReprisesEpuiseesError(
        reponse.questionId,
        SOUMISSIONS_MAX_PAR_PRODUCTION,
      );
    }
  }
}

const PRODUCTIONS_REPRENABLES: readonly string[] = [
  'fp-sheet',
  'fp-table-build',
];
