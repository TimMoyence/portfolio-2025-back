import { Inject, Injectable, Logger } from '@nestjs/common';
import { enArrierePlan } from '../../../../../common/application/en-arriere-plan';
import { envString } from '../../../../../config/environnement/env-readers.util';
import type {
  IFormationMailer,
  SyntheseDeSeance,
} from '../../../domain/bilan/IFormationMailer.port';
import type { SessionRecord } from '../../../domain/seance/acces/ISessions.repository';
import {
  expirationDeLEnvoi,
  prochainEssaiDEnvoi,
} from '../../../domain/seance/effacement/delais';
import type { IEntretienDesSeancesRepository } from '../../../domain/seance/effacement/IEntretienDesSeances.repository';
import { ENTRETIEN_DES_SEANCES, FORMATION_MAILER } from '../../../domain/token';
import { GetSessionResultsUseCase } from '../pilotage/GetSessionResults.useCase';

@Injectable()
export class RemettreLaSyntheseUseCase {
  private readonly logger = new Logger(RemettreLaSyntheseUseCase.name);

  constructor(
    @Inject(ENTRETIEN_DES_SEANCES)
    private readonly entretien: IEntretienDesSeancesRepository,
    private readonly results: GetSessionResultsUseCase,
    @Inject(FORMATION_MAILER)
    private readonly mailer: IFormationMailer,
  ) {}

  async lancer(
    session: SessionRecord,
    maintenant: Date,
  ): Promise<{ readonly envoi: Promise<void> }> {
    const reservee = await this.entretien.reserverLaSynthese(
      session.id,
      maintenant,
      expirationDeLEnvoi(maintenant),
    );
    if (!reservee) {
      return { envoi: Promise.resolve() };
    }
    const { resultats } = await this.results.bilanDe(session);
    const destinataire = envString('FORMATION_TEACHER_NOTIFICATION_TO') ?? '';
    const envoi = this.envoyer(session.id, destinataire, resultats, maintenant);
    enArrierePlan(
      envoi,
      `Envoi de la synthese formateur echoue pour ${destinataire}`,
      this.logger,
    );
    return { envoi };
  }

  private async envoyer(
    sessionId: string,
    destinataire: string,
    synthese: SyntheseDeSeance,
    maintenant: Date,
  ): Promise<void> {
    const nonPartie = () =>
      this.entretien.noterLEchec(
        sessionId,
        expirationDeLEnvoi(maintenant),
        prochainEssaiDEnvoi(maintenant),
      );
    let partie: boolean;
    try {
      partie = await this.mailer.sendSyntheseFormateur(destinataire, synthese);
    } catch (refus: unknown) {
      await nonPartie();
      throw refus;
    }
    await (partie ? this.entretien.noterLaRemise(sessionId) : nonPartie());
  }
}
