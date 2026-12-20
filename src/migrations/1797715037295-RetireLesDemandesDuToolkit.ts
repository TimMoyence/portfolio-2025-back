import { MigrationInterface, QueryRunner } from 'typeorm';

export class RetireLesDemandesDuToolkit1797715037295 implements MigrationInterface {
  name = 'RetireLesDemandesDuToolkit1797715037295';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "lead_magnet_requests"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "lead_magnet_requests" ("id" uuid PRIMARY KEY DEFAULT gen_random_uuid(), "first_name" character varying(50) NOT NULL, "email" character varying(255) NOT NULL, "formation_slug" character varying(100) NOT NULL, "terms_version" character varying(50) NOT NULL, "terms_locale" character varying(10) NOT NULL, "terms_accepted_at" TIMESTAMP WITH TIME ZONE NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "access_token" uuid DEFAULT gen_random_uuid(), "boite" text NOT NULL)`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_lead_magnet_requests_email_slug" ON "lead_magnet_requests" ("email", "formation_slug")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "idx_lead_magnet_requests_access_token" ON "lead_magnet_requests" ("access_token")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_lead_magnet_requests_boite_slug" ON "lead_magnet_requests" ("boite", "formation_slug")`,
    );
  }
}
