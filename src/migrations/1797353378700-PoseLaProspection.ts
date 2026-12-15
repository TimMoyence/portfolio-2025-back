import { MigrationInterface, QueryRunner } from 'typeorm';

export class PoseLaProspection1797353378700 implements MigrationInterface {
  name = 'PoseLaProspection1797353378700';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "prospects" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_or_created_by" character varying(50), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "siren" character varying(9) NOT NULL, "nom" text NOT NULL, "slug" text NOT NULL, "url_page" text NOT NULL, "code" character varying(4) NOT NULL, "envoye_a" TIMESTAMP WITH TIME ZONE, CONSTRAINT "UQ_83ca0f48cc6a37a2fb11f2b94fe" UNIQUE ("siren"), CONSTRAINT "UQ_f15b491f74b74f096f02c47a15c" UNIQUE ("slug"), CONSTRAINT "UQ_6c7d09f0e2454e1dbd187c2b7d7" UNIQUE ("code"), CONSTRAINT "PK_9fc60d8f29db14b861e3c96568e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "prospect_messages" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_or_created_by" character varying(50), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "prospect_id" uuid NOT NULL, "nom" text NOT NULL, "email" text, "telephone" text, "message" text NOT NULL, "le" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_e55765b74a823c484872702370f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "prospect_events" ("created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_or_created_by" character varying(50), "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "prospect_id" uuid NOT NULL, "type" character varying(20) NOT NULL, "source" character varying(10), "section" character varying(64), "canal" character varying(20), "duree_s" integer, "ville" text NOT NULL, "appareil" text NOT NULL, "le" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_4a0706ece82dc01fffaeb4b7373" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_b1f18cd381f581023cbad4f314" ON "prospect_events" ("prospect_id", "le") `,
    );
    await queryRunner.query(
      `ALTER TABLE "prospect_messages" ADD CONSTRAINT "FK_prospect_message_prospect" FOREIGN KEY ("prospect_id") REFERENCES "prospects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "prospect_events" ADD CONSTRAINT "FK_prospect_event_prospect" FOREIGN KEY ("prospect_id") REFERENCES "prospects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "prospect_events" DROP CONSTRAINT "FK_prospect_event_prospect"`,
    );
    await queryRunner.query(
      `ALTER TABLE "prospect_messages" DROP CONSTRAINT "FK_prospect_message_prospect"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_b1f18cd381f581023cbad4f314"`,
    );
    await queryRunner.query(`DROP TABLE "prospect_events"`);
    await queryRunner.query(`DROP TABLE "prospect_messages"`);
    await queryRunner.query(`DROP TABLE "prospects"`);
  }
}
