import { MigrationInterface, QueryRunner } from 'typeorm';

export class CompteLesVuesParJour1798885439485 implements MigrationInterface {
  name = 'CompteLesVuesParJour1798885439485';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "vues_par_jour" ("jour" date NOT NULL, "page" text NOT NULL, "origine" character varying(253) NOT NULL, "nombre" integer NOT NULL, CONSTRAINT "PK_37f4dfc69063ad2aa5a98e741b3" PRIMARY KEY ("jour", "page", "origine"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "vues_par_jour"`);
  }
}
