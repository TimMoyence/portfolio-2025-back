import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, LessThanOrEqual, Not, Repository } from 'typeorm';
import { aAffecte } from '../../../../common/infrastructure/typeorm/depots/lignes-affectees';
import type {
  IEntretienDesSeancesRepository,
  SeanceOubliee,
} from '../../domain/seance/effacement/IEntretienDesSeances.repository';
import { FormationSessionEntity } from '../entities/seance/FormationSession.entity';

const syntheseDue = (maintenant: Date) => ({
  syntheseParMail: In(['en-attente', 'non-partie']),
  syntheseDueLe: LessThanOrEqual(maintenant),
});

@Injectable()
export class EntretienDesSeancesRepositoryTypeORM implements IEntretienDesSeancesRepository {
  constructor(
    @InjectRepository(FormationSessionEntity)
    private readonly repo: Repository<FormationSessionEntity>,
  ) {}

  listerLesOubliees(maintenant: Date): Promise<readonly SeanceOubliee[]> {
    return this.repo.find({
      select: { id: true, teacherId: true },
      where: {
        etat: Not('terminee'),
        aCloreLe: LessThanOrEqual(maintenant),
      },
    });
  }

  async listerLesSynthesesDues(maintenant: Date): Promise<readonly string[]> {
    const dues = await this.repo.find({
      select: { id: true },
      where: syntheseDue(maintenant),
    });
    return dues.map(({ id }) => id);
  }

  async reserverLaSynthese(
    sessionId: string,
    maintenant: Date,
    expiration: Date,
  ): Promise<boolean> {
    return aAffecte(
      await this.repo.update(
        { id: sessionId, ...syntheseDue(maintenant) },
        { syntheseDueLe: expiration },
      ),
    );
  }

  async noterLaRemise(sessionId: string): Promise<void> {
    await this.repo.update(
      { id: sessionId },
      { syntheseParMail: 'envoyee', syntheseDueLe: null },
    );
  }

  async noterLEchec(
    sessionId: string,
    reservation: Date,
    prochainEssai: Date,
  ): Promise<void> {
    await this.repo.update(
      { id: sessionId, syntheseDueLe: reservation },
      { syntheseParMail: 'non-partie', syntheseDueLe: prochainEssai },
    );
  }

  async effacerLesRemises(closesAvant: Date): Promise<number> {
    const { affected } = await this.repo.delete({
      etat: 'terminee',
      syntheseParMail: 'envoyee',
      fermeeLe: LessThanOrEqual(closesAvant),
    });
    return affected ?? 0;
  }
}
