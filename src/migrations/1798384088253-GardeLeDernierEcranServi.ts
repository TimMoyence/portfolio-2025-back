import { MigrationInterface, QueryRunner } from 'typeorm';

export class GardeLeDernierEcranServi1798384088253 implements MigrationInterface {
  name = 'GardeLeDernierEcranServi1798384088253';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "formation_sessions" ADD "dernier_ecran_servi" boolean NOT NULL DEFAULT false`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "formation_sessions" DROP COLUMN "dernier_ecran_servi"`,
    );
  }
}
