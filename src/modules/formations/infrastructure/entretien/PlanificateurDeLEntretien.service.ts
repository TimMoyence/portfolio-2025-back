import { Injectable } from '@nestjs/common';
import { CronExpression } from '@nestjs/schedule';
import { TachePlanifiee } from '../../../../common/infrastructure/alertes/tache-planifiee';
import { EntretienDesSeancesUseCase } from '../../application/seance/effacement/EntretienDesSeances.useCase';

@Injectable()
export class PlanificateurDeLEntretienService {
  constructor(private readonly entretien: EntretienDesSeancesUseCase) {}

  @TachePlanifiee(CronExpression.EVERY_MINUTE, {
    name: 'entretien-des-seances',
    waitForCompletion: true,
  })
  async entretenir(): Promise<void> {
    const echec = await this.entretien.executer(new Date());
    if (echec !== undefined) throw echec;
  }
}
