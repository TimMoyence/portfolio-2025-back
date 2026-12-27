import { MigrationInterface, QueryRunner } from 'typeorm';

export class GardeLeSecondEssai1798382186952 implements MigrationInterface {
  name = 'GardeLeSecondEssai1798382186952';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "formation_answers" ADD "confusion_reprise" character varying(120)`,
    );
    await queryRunner.query(
      `ALTER TABLE "formation_answers" ADD "second_essai" jsonb`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "formation_answers" DROP COLUMN "second_essai"`,
    );
    await queryRunner.query(
      `ALTER TABLE "formation_answers" DROP COLUMN "confusion_reprise"`,
    );
  }
}
