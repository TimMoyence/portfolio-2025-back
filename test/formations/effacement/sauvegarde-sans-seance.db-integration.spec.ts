import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { DataSource } from 'typeorm';
import {
  buildDbIntegrationOptions,
  describeDb,
} from '../../helpers/base/db-integration-datasource';
import { RACINE } from '../../helpers/depot/racine';
import {
  ETUDIANTS,
  installerBancDeLEffacement,
} from '../../helpers/formations/seance/banc-de-l-effacement';
import { FORMATION_ENTITIES } from '../../helpers/formations/seance/formations-db';

const DELAI_TEST_MS = 60_000;
const BASE_RESTAUREE = 'portfolio_2025_restauree_ci';
const REGLAGE_INCONNU_DE_POSTGRES_16 = 'SET transaction_timeout = 0;\n';
const TAILLE_MAX = 256 * 1024 * 1024;

const connexion = (): NodeJS.ProcessEnv => ({
  ...process.env,
  PGHOST: process.env.DB_HOST,
  PGPORT: process.env.DB_PORT,
  PGUSER: process.env.DB_USERNAME,
  PGPASSWORD: process.env.DB_PASSWORD,
});

function optionsDeLaSauvegarde(): readonly string[] {
  const compose = readFileSync(join(RACINE, 'deploy/compose.yaml'), 'utf8');
  const options = /^ {6}POSTGRES_EXTRA_OPTS: '([^']+)'$/m.exec(compose)?.[1];
  return options?.split(' ') ?? ['-Z1'];
}

function sauvegarder(): string {
  const archive = execFileSync(
    '/usr/bin/env',
    ['pg_dump', '-d', String(process.env.DB_NAME), ...optionsDeLaSauvegarde()],
    { env: connexion(), maxBuffer: TAILLE_MAX },
  );
  return gunzipSync(archive)
    .toString('utf8')
    .replace(REGLAGE_INCONNU_DE_POSTGRES_16, '');
}

describeDb('EFF-2 · la sauvegarde ignore les séances', () => {
  jest.setTimeout(DELAI_TEST_MS);
  const banc = installerBancDeLEffacement();

  const tables = async (): Promise<{
    readonly deSeance: readonly string[];
    readonly gardees: readonly string[];
  }> => {
    const lignes: { nom: string }[] = await banc
      .contexte()
      .dataSource.query(
        `SELECT "tablename" AS "nom" FROM "pg_tables" WHERE "schemaname" = 'public'`,
      );
    const deSeance = await banc.tablesDeSeance();
    return {
      deSeance,
      gardees: lignes
        .map(({ nom }) => nom)
        .filter((nom) => !deSeance.includes(nom)),
    };
  };
  const copie = (sauvegarde: string, table: string): boolean =>
    sauvegarde.includes(`COPY public.${table} (`);

  it('ne porte les lignes d aucune table de séance, et garde toutes les autres', async () => {
    await banc.ouvrir();
    const { deSeance, gardees } = await tables();
    const sauvegarde = sauvegarder();

    expect(deSeance).toEqual(
      expect.arrayContaining([
        'formation_sessions',
        'formation_participants',
        'formation_answers',
        'formation_incidents',
      ]),
    );
    expect(deSeance.filter((table) => copie(sauvegarde, table))).toEqual([]);
    expect(gardees).toEqual(
      expect.arrayContaining([
        'formation_mastery',
        'formation_course_contents',
      ]),
    );
    expect(gardees.filter((table) => !copie(sauvegarde, table))).toEqual([]);
    for (const { prenom, nom, email } of ETUDIANTS) {
      expect(sauvegarde).not.toContain(prenom);
      expect(sauvegarde).not.toContain(nom);
      expect(sauvegarde).not.toContain(email);
    }
  });

  it('restaurée, elle rend une base que l API lit : aucune séance, tous les cours', async () => {
    await banc.ouvrir();
    const cours = await banc.totalDe('formation_course_contents');
    const { dataSource } = banc.contexte();
    await dataSource.query(`DROP DATABASE IF EXISTS "${BASE_RESTAUREE}"`);
    await dataSource.query(`CREATE DATABASE "${BASE_RESTAUREE}"`);
    const restauree = new DataSource({
      ...buildDbIntegrationOptions(FORMATION_ENTITIES, {
        ...process.env,
        DB_NAME: BASE_RESTAUREE,
      }),
      synchronize: false,
      dropSchema: false,
    });
    try {
      execFileSync(
        '/usr/bin/env',
        ['psql', '-q', '-v', 'ON_ERROR_STOP=1', '-d', BASE_RESTAUREE],
        {
          env: connexion(),
          input: sauvegarder(),
          maxBuffer: TAILLE_MAX,
        },
      );
      await restauree.initialize();
      const totaux = Object.fromEntries(
        await Promise.all(
          FORMATION_ENTITIES.map(async (entite) => {
            const depot = restauree.getRepository(entite);
            return [
              depot.metadata.tableName,
              (await depot.find()).length,
            ] as const;
          }),
        ),
      );

      expect(totaux).toMatchObject({
        formation_sessions: 0,
        formation_participants: 0,
        formation_answers: 0,
        formation_course_contents: cours,
      });
      expect(cours).toBeGreaterThan(0);
      expect(totaux['formation_mastery']).toBeGreaterThan(0);
    } finally {
      if (restauree.isInitialized) {
        await restauree.destroy();
      }
      await dataSource.query(`DROP DATABASE IF EXISTS "${BASE_RESTAUREE}"`);
    }
  });
});
