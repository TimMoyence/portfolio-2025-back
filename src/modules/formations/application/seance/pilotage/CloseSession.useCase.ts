import { Inject, Injectable } from '@nestjs/common';
import type { ISessionStateCache } from '../../../domain/seance/etat/ISessionStateCache.port';
import type { ISessionsRepository } from '../../../domain/seance/acces/ISessions.repository';
import {
  SESSION_STATE_CACHE,
  SESSIONS_REPOSITORY,
} from '../../../domain/token';
import { RemettreLaSyntheseUseCase } from '../effacement/RemettreLaSynthese.useCase';
import { ecrireSurLaRevisionLue } from './SessionAccess';

@Injectable()
export class CloseSessionUseCase {
  constructor(
    @Inject(SESSIONS_REPOSITORY)
    private readonly sessions: ISessionsRepository,
    private readonly synthese: RemettreLaSyntheseUseCase,
    @Inject(SESSION_STATE_CACHE)
    private readonly cache: ISessionStateCache,
  ) {}

  async execute(sessionId: string, teacherId: string): Promise<void> {
    await this.clore(sessionId, teacherId, new Date());
  }

  async clore(
    sessionId: string,
    teacherId: string,
    maintenant: Date,
  ): Promise<{ readonly envoi: Promise<void> }> {
    const misAJour = await ecrireSurLaRevisionLue(
      this.sessions,
      { sessionId, teacherId },
      () =>
        Promise.resolve({
          etat: 'terminee',
          fermeeLe: maintenant,
          syntheseParMail: 'en-attente',
          syntheseDueLe: maintenant,
        }),
    );

    this.cache.drop(sessionId, misAJour.revision);

    return this.synthese.lancer(misAJour, maintenant);
  }
}
