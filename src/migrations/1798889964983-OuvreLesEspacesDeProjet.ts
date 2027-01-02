import { MigrationInterface, QueryRunner } from 'typeorm';

export class OuvreLesEspacesDeProjet1798889964983 implements MigrationInterface {
  name = 'OuvreLesEspacesDeProjet1798889964983';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "espaces" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "client" text NOT NULL, "mise_en_ligne_le" date, "echeance" date, "empreinte" character varying(64) NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_9ae2628ff2f56ceb7ef5e970f6a" UNIQUE ("empreinte"), CONSTRAINT "PK_9e5942e8447edf19fd68e441501" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "entrees_d_espace" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "espace_id" uuid NOT NULL, "rang" SERIAL NOT NULL, "contenu" jsonb NOT NULL, "ajoutee_le" date NOT NULL, "validee_le" date, CONSTRAINT "PK_aef14d9aa0e560ff0256dc7e400" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_4df6cad154e20dd3da1da5ab31" ON "entrees_d_espace" ("espace_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "entrees_d_espace" ADD CONSTRAINT "FK_4df6cad154e20dd3da1da5ab31d" FOREIGN KEY ("espace_id") REFERENCES "espaces"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "entrees_d_espace" DROP CONSTRAINT "FK_4df6cad154e20dd3da1da5ab31d"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_4df6cad154e20dd3da1da5ab31"`,
    );
    await queryRunner.query(`DROP TABLE "entrees_d_espace"`);
    await queryRunner.query(`DROP TABLE "espaces"`);
  }
}
