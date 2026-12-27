import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EntretienDesSeancesUseCase } from '../../application/seance/effacement/EntretienDesSeances.useCase';

@Injectable()
export class PlanificateurDeLEntretienService {
  constructor(private readonly entretien: EntretienDesSeancesUseCase) {}

  @Cron(CronExpression.EVERY_MINUTE, {
    name: 'entretien-des-seances',
    waitForCompletion: true,
  })
  entretenir(): Promise<void> {
    return this.entretien.executer(new Date());
  }
}
