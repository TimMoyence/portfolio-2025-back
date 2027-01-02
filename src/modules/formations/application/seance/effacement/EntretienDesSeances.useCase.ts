import { Inject, Injectable, Logger } from '@nestjs/common';
import { journaliserLEchec } from '../../../../../common/application/en-arriere-plan';
import type { ISessionsRepository } from '../../../domain/seance/acces/ISessions.repository';
import { SessionClosedError } from '../../../domain/errors/FormationErrors';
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

  async executer(maintenant: Date): Promise<Error | undefined> {
    const echecs: Error[] = [];
    const tenter = (tache: Promise<void>, echec: string): Promise<void> =>
      journaliserLEchec(
        tache.catch((erreur: Error) => {
          if (!(erreur instanceof SessionClosedError)) echecs.push(erreur);
          throw erreur;
        }),
        echec,
        this.logger,
      );
    for (const { id, teacherId } of await this.entretien.listerLesOubliees(
      maintenant,
    )) {
      await tenter(
        this.clore(id, teacherId, maintenant),
        `Clôture automatique de la séance ${id} en échec`,
      );
    }
    for (const id of await this.entretien.listerLesSynthesesDues(maintenant)) {
      await tenter(
        this.remettre(id, maintenant),
        `Synthèse de la séance ${id} en échec`,
      );
    }
    const effacees = await this.entretien.effacerLesRemises(
      effacableSiCloseAvant(maintenant),
    );
    if (effacees > 0) {
      this.logger.log(`${effacees} séance(s) close(s) effacée(s)`);
    }
    return echecs[0];
  }

  private async clore(
    id: string,
    teacherId: string,
    maintenant: Date,
  ): Promise<void> {
    const { envoi } = await this.cloture.clore(id, teacherId, maintenant);
    await envoi;
  }

  private async remettre(id: string, maintenant: Date): Promise<void> {
    const session = await this.sessions.findById(id);
    if (session !== null) {
      const { envoi } = await this.synthese.lancer(session, maintenant);
      await envoi;
    }
  }
}
