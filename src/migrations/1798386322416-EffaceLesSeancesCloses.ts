import { MigrationInterface, QueryRunner } from 'typeorm';

export class EffaceLesSeancesCloses1798386322416 implements MigrationInterface {
  name = 'EffaceLesSeancesCloses1798386322416';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "formation_sessions" ADD "a_clore_le" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "formation_sessions" ADD "synthese_par_mail" character varying(10)`,
    );
    await queryRunner.query(
      `ALTER TABLE "formation_sessions" ADD "synthese_due_le" TIMESTAMP WITH TIME ZONE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "formation_sessions" DROP COLUMN "synthese_due_le"`,
    );
    await queryRunner.query(
      `ALTER TABLE "formation_sessions" DROP COLUMN "synthese_par_mail"`,
    );
    await queryRunner.query(
      `ALTER TABLE "formation_sessions" DROP COLUMN "a_clore_le"`,
    );
  }
}
