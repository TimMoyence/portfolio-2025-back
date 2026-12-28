import { Inject, Injectable, Logger } from '@nestjs/common';
import { journaliserLEchec } from '../../../../../common/application/en-arriere-plan';
import type { ISessionsRepository } from '../../../domain/seance/acces/ISessions.repository';
import { effacableSiCloseAvant } from '../../../domain/seance/effacement/delais';
import type { IEntretienDesSeancesRepository } from '../../../domain/seance/effacement/IEntretienDesSeances.repository';
import {
  ENTRETIEN_DES_SEANCES,
  SESSIONS_REPOSITORY,
} from '../../../domain/token';
import { CloseSessionUseCase } from '../pilotage/CloseSession.useCase';
import { RemettreLaSyntheseUseCase } from './RemettreLaSynthese.useCase';

@Injectable()
export class EntretienDesSeancesUseCase {
  private readonly logger = new Logger(EntretienDesSeancesUseCase.name);

  constructor(
    @Inject(ENTRETIEN_DES_SEANCES)
    private readonly entretien: IEntretienDesSeancesRepository,
    @Inject(SESSIONS_REPOSITORY)
    private readonly sessions: ISessionsRepository,
    private readonly cloture: CloseSessionUseCase,
    private readonly synthese: RemettreLaSyntheseUseCase,
  ) {}

  async executer(maintenant: Date): Promise<void> {
    for (const { id, teacherId } of await this.entretien.listerLesOubliees(
      maintenant,
    )) {
      await journaliserLEchec(
        this.cloture.execute(id, teacherId, maintenant),
        `Clôture automatique de la séance ${id} en échec`,
        this.logger,
      );
    }
    for (const id of await this.entretien.listerLesSynthesesDues(maintenant)) {
      await journaliserLEchec(
        this.remettre(id, maintenant),
        `Synthèse de la séance ${id} en échec`,
        this.logger,
      );
    }
    const effacees = await this.entretien.effacerLesRemises(
      effacableSiCloseAvant(maintenant),
    );
    if (effacees > 0) {
      this.logger.log(`${effacees} séance(s) close(s) effacée(s)`);
    }
  }

  private async remettre(id: string, maintenant: Date): Promise<void> {
    const session = await this.sessions.findById(id);
    if (session !== null) {
      const { envoi } = await this.synthese.lancer(session, maintenant);
      await envoi;
    }
  }
}
