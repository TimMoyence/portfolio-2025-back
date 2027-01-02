import { MigrationInterface, QueryRunner } from 'typeorm';

export class DonneUnCodeDeRecommandation1798890847284 implements MigrationInterface {
  name = 'DonneUnCodeDeRecommandation1798890847284';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "espaces" ADD "code_de_recommandation" uuid NOT NULL DEFAULT uuid_generate_v4()`,
    );
    await queryRunner.query(
      `ALTER TABLE "espaces" ADD CONSTRAINT "UQ_ca1c316107efc8109a617a4d562" UNIQUE ("code_de_recommandation")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "espaces" DROP CONSTRAINT "UQ_ca1c316107efc8109a617a4d562"`,
    );
    await queryRunner.query(
      `ALTER TABLE "espaces" DROP COLUMN "code_de_recommandation"`,
    );
  }
}
