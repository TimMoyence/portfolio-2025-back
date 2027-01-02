import { Injectable, Logger } from '@nestjs/common';
import { CronExpression } from '@nestjs/schedule';
import { TachePlanifiee } from '../../alertes/tache-planifiee';
import type { EntityTarget, ObjectLiteral } from 'typeorm';
import { DataSource, IsNull, Not } from 'typeorm';
import { MOIS_DE_CONSERVATION_DE_LA_PROVENANCE } from '../../../domain/liens/provenance';
import { ColonnesDeRequete } from './ColonnesDeProvenance';
import { ColonnesEphemeres } from './ColonnesEphemeres';
import { poseeIlYAPlusDeMois } from '../horloge-de-la-base';

const COLONNES_DE_PROVENANCE = ['ip', 'userAgent', 'referer'] as const;

@Injectable()
export class EffacementDesProvenancesService {
  private readonly logger = new Logger(EffacementDesProvenancesService.name);

  constructor(private readonly dataSource: DataSource) {}

  @TachePlanifiee(CronExpression.EVERY_DAY_AT_4AM)
  async effacer(): Promise<number> {
    const perimee = poseeIlYAPlusDeMois(MOIS_DE_CONSERVATION_DE_LA_PROVENANCE);
    let effacees = 0;
    for (const entite of this.entitesHeritantDe(ColonnesDeRequete)) {
      const { affected } = await this.dataSource
        .createQueryBuilder()
        .update(entite)
        .set({ ip: null, userAgent: null, referer: null })
        .where(
          COLONNES_DE_PROVENANCE.map((colonne) => ({
            createdAt: perimee,
            [colonne]: Not(IsNull()),
          })),
        )
        .execute();
      effacees += affected ?? 0;
    }
    for (const entite of this.entitesHeritantDe(ColonnesEphemeres)) {
      const { affected } = await this.dataSource
        .createQueryBuilder()
        .delete()
        .from(entite)
        .where({ createdAt: perimee })
        .execute();
      effacees += affected ?? 0;
    }
    this.logger.log(
      `Provenance effacée de ${effacees} ligne(s) de plus de ${MOIS_DE_CONSERVATION_DE_LA_PROVENANCE} mois`,
    );
    return effacees;
  }

  private entitesHeritantDe(
    ancetre: abstract new () => object,
  ): EntityTarget<ObjectLiteral>[] {
    return this.dataSource.entityMetadatas
      .filter(({ inheritanceTree }) => inheritanceTree.includes(ancetre))
      .map(({ target }) => target);
  }
}
