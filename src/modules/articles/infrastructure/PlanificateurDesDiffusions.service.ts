import { Injectable } from '@nestjs/common';
import { CronExpression } from '@nestjs/schedule';
import { TachePlanifiee } from '../../../common/infrastructure/alertes/tache-planifiee';
import { EnvoyerLesDiffusionsDuesUseCase } from '../application/diffusion/EnvoyerLesDiffusionsDues.useCase';

@Injectable()
export class PlanificateurDesDiffusionsService {
  constructor(private readonly envoi: EnvoyerLesDiffusionsDuesUseCase) {}

  @TachePlanifiee(CronExpression.EVERY_MINUTE, {
    name: 'diffusions-dues',
    waitForCompletion: true,
  })
  envoyerLesDues(): Promise<void> {
    return this.envoi.executer(new Date());
  }
}
