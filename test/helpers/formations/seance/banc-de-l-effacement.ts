import { EntretienDesSeancesUseCase } from '../../../../src/modules/formations/application/seance/effacement/EntretienDesSeances.useCase';
import type { IFormationMailer } from '../../../../src/modules/formations/domain/bilan/IFormationMailer.port';
import { FormationMailerService } from '../../../../src/modules/formations/infrastructure/FormationMailer.service';
import {
  buildCoursDeClasse,
  creerCatalogueDeTest,
  reponseDeClasse,
} from '../../../factories/formations/cours/cours.factory';
import { buildBareme } from '../../../factories/formations/formation.factory';
import { espionnerLeLogger } from '../../http/silence-nest-logger';
import { installerEnvFormations } from './env-formations';
import { DELAI_OUVERTURE_CONTEXTE_MS } from './formations-db';
import {
  clientFormations,
  monterBancFormations,
  patienter,
  type BancFormations,
} from './formations-harness';

const COURS = buildCoursDeClasse(2);
const FORMATEUR = 'd4444444-4444-4444-8444-444444444444';
const MINUTE_MS = 60_000;
const ATTENTE_DU_JOURNAL_MS = 5_000;
const NIVEAUX = ['log', 'warn', 'error', 'debug'] as const;

export const SYNTHESE_A = 'effacement-formateur@example.test';
export const ECRAN_DU_COURS = COURS.ecrans[0].id;
export const ETUDIANTS = [
  { prenom: 'Zéphyrine', nom: 'Quillivic', email: 'zq@example.test' },
  { prenom: 'Théophraste', nom: 'Bougainvert', email: 'tb@example.test' },
] as const;

type EnvoiDeLaSynthese = IFormationMailer['sendSyntheseFormateur'];

interface Inscrit {
  readonly participantId: string;
  readonly jeton: string;
}

export function installerBancDeLEffacement() {
  let banc: BancFormations;
  const journal: string[] = [];
  const envoyer: jest.MockedFunction<EnvoiDeLaSynthese> = jest.fn();

  installerEnvFormations({ syntheseA: SYNTHESE_A });

  beforeAll(async () => {
    banc = await monterBancFormations(creerCatalogueDeTest(COURS));
    banc.mailer.sendSyntheseFormateur.mockImplementation(envoyer);
    for (const niveau of NIVEAUX) {
      espionnerLeLogger(niveau, (message) => {
        journal.push(String(message));
      });
    }
  }, DELAI_OUVERTURE_CONTEXTE_MS);

  afterAll(() => banc.fermer());

  beforeEach(async () => {
    await banc.contexte.nettoyer();
    journal.length = 0;
    envoyer.mockReset().mockResolvedValue(true);
  });

  const formateur = (methode: 'post' | 'get', suffixe: string) =>
    clientFormations(banc.app, FORMATEUR).formateur(methode, suffixe);

  const passer = (minutes: number): Promise<Error | undefined> =>
    banc.app
      .get(EntretienDesSeancesUseCase)
      .executer(new Date(Date.now() + minutes * MINUTE_MS));

  const resultatsDe = async (sessionId: string) => {
    const lecture = await formateur('get', `/sessions/${sessionId}/results`);
    return lecture.body as Readonly<
      Record<'syntheseParMail' | 'fermeeLe' | 'effacementLe', unknown>
    >;
  };

  const tablesDeSeance = async (): Promise<readonly string[]> => {
    const tables: { nom: string }[] = await banc.contexte.dataSource.query(
      `WITH RECURSIVE "de_seance" AS (
         SELECT 'formation_sessions'::regclass::oid AS "id"
         UNION
         SELECT c."conrelid" FROM "pg_constraint" c
         JOIN "de_seance" d ON c."confrelid" = d."id" AND c."contype" = 'f'
       )
       SELECT "id"::regclass::text AS "nom" FROM "de_seance"
       UNION
       SELECT "table_name" FROM "information_schema"."columns"
       WHERE "table_schema" = 'public' AND "column_name" = 'session_id'`,
    );
    return tables.map(({ nom }) => nom);
  };

  const attendreAuJournal = async (texte: string): Promise<void> => {
    const limite = Date.now() + ATTENTE_DU_JOURNAL_MS;
    while (!journal.some((ligne) => ligne.includes(texte))) {
      if (Date.now() > limite) {
        throw new Error(`« ${texte} » absent du journal`);
      }
      await patienter(20);
    }
  };

  const lignesDe = async (
    sessionId: string,
  ): Promise<Readonly<Record<string, number>>> => {
    const tables = await tablesDeSeance();
    const lignes = await Promise.all(
      tables.map(async (table) => {
        const colonne = table === 'formation_sessions' ? 'id' : 'session_id';
        const [{ total }]: { total: number }[] =
          await banc.contexte.dataSource.query(
            `SELECT COUNT(*)::int AS "total" FROM "${table}" WHERE "${colonne}" = $1`,
            [sessionId],
          );
        return [table, total] as const;
      }),
    );
    return Object.fromEntries(lignes);
  };

  const totalDe = async (table: string): Promise<number> => {
    const [{ total }]: { total: number }[] =
      await banc.contexte.dataSource.query(
        `SELECT COUNT(*)::int AS "total" FROM "${table}"`,
      );
    return total;
  };

  const ouvrir = async ({
    etudiants = ETUDIANTS.length as number,
    demarree = true,
  } = {}): Promise<string> => {
    const ouverture = await formateur('post', '/sessions')
      .send({ courseSlug: COURS.slug })
      .expect(201);
    const { sessionId, code } = ouverture.body as {
      sessionId: string;
      code: string;
    };
    if (demarree) {
      await formateur('post', `/sessions/${sessionId}/start`).expect(204);
    }
    const client = clientFormations(banc.app, FORMATEUR);
    for (const identite of ETUDIANTS.slice(0, etudiants)) {
      const inscription = await client
        .anonyme(`/sessions/${code}/join`)
        .send(identite)
        .expect(201);
      const { participantId, jeton } = inscription.body as Inscrit;
      await client
        .participant(`/sessions/${sessionId}/answers`, jeton)
        .send(reponseDeClasse(COURS, 0))
        .expect(201);
      await banc.contexte.incidents.createMany([
        {
          sessionId,
          participantId,
          type: 'tab_hidden',
          contexte: null,
          horodatage: new Date(),
        },
      ]);
    }
    return sessionId;
  };

  const ouvrirSansSuivi = async (code: string): Promise<string> => {
    const seance = await banc.contexte.sessions.create({
      courseSlug: COURS.slug,
      courseVersion: 1,
      teacherId: FORMATEUR,
      code,
      bareme: buildBareme(),
    });
    return seance.id;
  };

  return {
    journal,
    passer,
    tablesDeSeance,
    attendreAuJournal,
    lignesDe,
    totalDe,
    ouvrir,
    ouvrirSansSuivi,
    contexte: () => banc.contexte,
    envois: () => envoyer,
    clore: (sessionId: string) =>
      formateur('post', `/sessions/${sessionId}/close`),
    annoter: (sessionId: string) =>
      formateur('post', `/sessions/${sessionId}/annotations`).send({
        screenId: ECRAN_DU_COURS,
        note: 'Reprendre la page 2',
      }),
    etatDe: async (sessionId: string) =>
      (await banc.contexte.sessions.findById(sessionId))?.etat ?? null,
    syntheseDe: async (sessionId: string) =>
      (await resultatsDe(sessionId)).syntheseParMail,
    effacementAnnonce: async (sessionId: string) => {
      const { fermeeLe, effacementLe } = await resultatsDe(sessionId);
      return typeof effacementLe === 'string'
        ? (Date.parse(effacementLe) - Date.parse(String(fermeeLe))) / MINUTE_MS
        : effacementLe;
    },
    envoyerParLeVraiService: () => {
      const service = new FormationMailerService();
      envoyer.mockImplementation((destinataire, rapport) =>
        service.sendSyntheseFormateur(destinataire, rapport),
      );
    },
  };
}
