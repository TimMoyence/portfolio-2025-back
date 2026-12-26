import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { ProgresRepository } from '../domain/ports';
import type {
  CasRefait,
  CompteDUnAtelier,
  CompteDUneQuestion,
} from '../domain/progres/Progres';

@Injectable()
export class ProgresRepositoryTypeORM implements ProgresRepository {
  constructor(private readonly dataSource: DataSource) {}

  async compter(
    { formation, question, avant, apres }: CasRefait,
    jour: string,
  ): Promise<void> {
    await this.dataSource.query(
      `INSERT INTO "progres_de_formation" AS "deja"
         ("jour", "formation", "question", "essais", "avant", "apres")
       VALUES ($1, $2, $3, 1, $4, $5)
       ON CONFLICT ("jour", "formation", "question") DO UPDATE SET
         "essais" = "deja"."essais" + 1,
         "avant" = "deja"."avant" + EXCLUDED."avant",
         "apres" = "deja"."apres" + EXCLUDED."apres"`,
      [jour, formation, question, Number(avant), Number(apres)],
    );
  }

  comptesParQuestion(): Promise<readonly CompteDUneQuestion[]> {
    return this.dataSource.query(
      `SELECT "formation", "question", SUM("essais")::int AS "essais",
         SUM("avant")::int AS "avant", SUM("apres")::int AS "apres"
       FROM "progres_de_formation" GROUP BY "formation", "question"`,
    );
  }

  comptesParAtelier(): Promise<readonly CompteDUnAtelier[]> {
    return this.dataSource.query(
      `SELECT "atelier", COUNT(DISTINCT "correction"."id")::int AS "corrections",
         COUNT(*) FILTER (WHERE "etat" = 'reussi')::int AS "reussis",
         COUNT(*) FILTER (WHERE "etat" = 'a_revoir')::int AS "aRevoir"
       FROM "corrections_d_atelier" AS "correction"
       CROSS JOIN LATERAL jsonb_each_text("correction"."etats") AS "critere"("id", "etat")
       GROUP BY "atelier"`,
    );
  }
}
