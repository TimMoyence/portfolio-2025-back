import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreeLesProgresDeFormation1798218960500 implements MigrationInterface {
  name = 'CreeLesProgresDeFormation1798218960500';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "progres_de_formation" ("jour" date NOT NULL, "formation" character varying(60) NOT NULL, "question" character varying(40) NOT NULL, "essais" integer NOT NULL, "avant" integer NOT NULL, "apres" integer NOT NULL, CONSTRAINT "PK_509f1be15e4f3c4ac07b5b8a871" PRIMARY KEY ("jour", "formation", "question"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "progres_de_formation"`);
  }
}
