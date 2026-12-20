import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreeLesCorrectionsDAtelier1797709981130 implements MigrationInterface {
  name = 'CreeLesCorrectionsDAtelier1797709981130';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "corrections_d_atelier" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "atelier" character varying(60) NOT NULL, "langue" character varying(2) NOT NULL, "jour" date NOT NULL, "etats" jsonb NOT NULL, CONSTRAINT "PK_9706dcda03737a4059027ad9ef2" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "corrections_d_atelier"`);
  }
}
