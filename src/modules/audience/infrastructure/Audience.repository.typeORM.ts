import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, type Repository } from 'typeorm';
import type {
  CompteurDeVues,
  IAudienceRepository,
  VueDePage,
} from '../domain/ports';
import { VuesDUnePageEntity } from './entities/VuesDUnePage.entity';

@Injectable()
export class AudienceRepositoryTypeORM implements IAudienceRepository {
  constructor(
    @InjectRepository(VuesDUnePageEntity)
    private readonly vues: Repository<VuesDUnePageEntity>,
  ) {}

  async ajouterUneVue({ jour, page, origine }: VueDePage): Promise<void> {
    await this.vues.query(
      `INSERT INTO "vues_par_jour" AS "deja"
         ("jour", "page", "origine", "nombre")
       VALUES ($1, $2, $3, 1)
       ON CONFLICT ("jour", "page", "origine") DO UPDATE SET
         "nombre" = "deja"."nombre" + 1`,
      [jour, page, origine],
    );
  }

  compteursDepuis(jour: string): Promise<readonly CompteurDeVues[]> {
    return this.vues.findBy({ jour: MoreThanOrEqual(jour) });
  }
}
