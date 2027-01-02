import { Inject, Injectable, Logger } from '@nestjs/common';
import { CronExpression } from '@nestjs/schedule';
import { jourAParis } from '../../../common/domain/dates/jour-a-paris';
import { TachePlanifiee } from '../../../common/infrastructure/alertes/tache-planifiee';
import { ESPACES_REPOSITORY, type IEspacesRepository } from '../domain/ports';

@Injectable()
export class EffacementDesEspacesClos {
  private readonly logger = new Logger(EffacementDesEspacesClos.name);

  constructor(
    @Inject(ESPACES_REPOSITORY) private readonly depot: IEspacesRepository,
  ) {}

  @TachePlanifiee(CronExpression.EVERY_DAY_AT_3AM, {
    timeZone: 'Europe/Paris',
  })
  async effacer(): Promise<void> {
    const nombre = await this.depot.effacerLesEchusAvant(
      jourAParis(new Date()),
    );
    this.logger.log(`Effacé ${nombre} espace(s) clos depuis douze mois`);
  }
}
