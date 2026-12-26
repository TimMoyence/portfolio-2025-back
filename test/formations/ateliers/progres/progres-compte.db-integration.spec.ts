import { CorrectionDAtelierEntity } from '../../../../src/modules/ateliers/infrastructure/entities/CorrectionDAtelier.entity';
import { ProgresDeFormationEntity } from '../../../../src/modules/ateliers/infrastructure/entities/ProgresDeFormation.entity';
import { ProgresRepositoryTypeORM } from '../../../../src/modules/ateliers/infrastructure/Progres.repository.typeORM';
import {
  baseMigreeDeLaSuite,
  colonnesDeLaTable,
  describeDb,
  TOUTES_LES_MIGRATIONS,
} from '../../../helpers/base/db-integration-datasource';
import { hypothesesLivrees } from '../../../helpers/formations/ateliers/hypotheses-servies';
import { CAS_REFAIT } from '../../../helpers/formations/ateliers/briques-des-progres';
import { applicationDesProgres } from '../../../helpers/formations/ateliers/montage-des-progres';
import { dateSeuleSimulee } from '../../../helpers/temps/horloge';

const FORMATION = 'prompt-grand-public';

describeDb('PRG-1 · un cas refait ajoute un avant et un après', () => {
  dateSeuleSimulee(new Date('2026-12-19T23:30:00.000Z'));
  const base = baseMigreeDeLaSuite(
    [CorrectionDAtelierEntity, ProgresDeFormationEntity],
    [TOUTES_LES_MIGRATIONS],
  );
  const { envoyer, lire } = applicationDesProgres(
    () => new ProgresRepositoryTypeORM(base()),
  );

  const lignes = (): Promise<Record<string, unknown>[]> =>
    base().query(
      `SELECT "jour"::text, "formation", "question", "essais", "avant", "apres"
       FROM "progres_de_formation" ORDER BY "formation", "question"`,
    );

  beforeEach(async () => {
    await base().query('DELETE FROM "progres_de_formation"');
    await base().query('DELETE FROM "corrections_d_atelier"');
  });

  it('compte un essai au jour de Paris, puis ajoute le suivant sur la même ligne', async () => {
    expect((await envoyer(FORMATION, CAS_REFAIT)).status).toBe(204);
    const ligne = {
      jour: '2026-12-20',
      formation: FORMATION,
      question: 'expert',
    };
    expect(await lignes()).toEqual([
      { ...ligne, essais: 1, avant: 0, apres: 1 },
    ]);

    await envoyer(FORMATION, { ...CAS_REFAIT, avant: true }).expect(204);
    expect(await lignes()).toEqual([
      { ...ligne, essais: 2, avant: 1, apres: 2 },
    ]);
  });

  it('compte une réussite avant suivie d’une erreur après', async () => {
    await envoyer(FORMATION, {
      ...CAS_REFAIT,
      avant: true,
      apres: false,
    }).expect(204);

    expect(await lignes()).toMatchObject([{ essais: 1, avant: 1, apres: 0 }]);
  });

  it('PRG-5 · une question d’un cas réel se compte', async () => {
    const formation = 'prouver-son-code-avec-une-ia';
    const question = 'rouge-d-abord';

    await envoyer(formation, { ...CAS_REFAIT, question }).expect(204);

    expect(await lignes()).toEqual([
      {
        jour: '2026-12-20',
        formation,
        question,
        essais: 1,
        avant: 0,
        apres: 1,
      },
    ]);
  });

  it('n’en perd aucun quand ils arrivent ensemble', async () => {
    await Promise.all(
      Array.from({ length: 12 }, () => envoyer(FORMATION).expect(204)),
    );

    expect(await lignes()).toMatchObject([{ essais: 12, avant: 0, apres: 12 }]);
  });

  it('ne garde que le jour, la formation, la question et trois nombres', async () => {
    expect(
      new Set(await colonnesDeLaTable(base(), 'progres_de_formation')),
    ).toEqual(
      new Set(['jour', 'formation', 'question', 'essais', 'avant', 'apres']),
    );
  });

  it.each([
    ['formation inconnue', 'inconnue', CAS_REFAIT, 404],
    ['refaire d’un atelier', `${FORMATION}-refaire`, CAS_REFAIT, 404],
    [
      'question d’une autre formation',
      FORMATION,
      { ...CAS_REFAIT, question: 'fini-quand' },
      400,
    ],
    [
      'question générale sur un cas réel',
      'automatiser-avec-ia',
      CAS_REFAIT,
      400,
    ],
    [
      'question d’un autre cas réel',
      'audit-seo-diy',
      { ...CAS_REFAIT, question: 'rouge-d-abord' },
      400,
    ],
    ['question inconnue', FORMATION, { ...CAS_REFAIT, question: 'autre' }, 400],
    ['avant absent', FORMATION, { question: 'expert', apres: true }, 400],
    ['avant null', FORMATION, { ...CAS_REFAIT, avant: null }, 400],
    ['avant « oui »', FORMATION, { ...CAS_REFAIT, avant: 'oui' }, 400],
    [
      'avant « true » en texte',
      FORMATION,
      { ...CAS_REFAIT, avant: 'true' },
      400,
    ],
    ['champ en trop', FORMATION, { ...CAS_REFAIT, reponse: 'mon texte' }, 400],
    ['corps mal formé et formation inconnue', 'inconnue', {}, 400],
    ['tableau d’un cas valide', FORMATION, [CAS_REFAIT], 400],
  ])(
    'refuse sans rien compter : %s',
    async (_cas, formation, corps, statut) => {
      expect((await envoyer(formation, corps)).status).toBe(statut);
      expect(await lignes()).toEqual([]);
    },
  );

  it('livre au front huit formations et trente-six questions', () => {
    const livrees = Object.values(hypothesesLivrees());

    expect(livrees).toHaveLength(8);
    expect(livrees.flatMap((questions) => Object.keys(questions))).toHaveLength(
      36,
    );
  });

  it('relit les comptes de plusieurs jours et les critères des ateliers', async () => {
    await envoyer(FORMATION).expect(204);
    await base().query(
      `INSERT INTO "progres_de_formation" VALUES ('2026-12-01', $1, 'expert', 2, 2, 1)`,
      [FORMATION],
    );
    await base().query(
      `INSERT INTO "corrections_d_atelier" ("atelier", "langue", "jour", "etats") VALUES
       ($1, 'fr', '2026-12-01', '{"a":"reussi","b":"a_revoir","c":"a_verifier"}'),
       ($1, 'en', '2026-12-02', '{"a":"reussi","b":"reussi"}'),
       ($1 || '-refaire', 'fr', '2026-12-02', '{"a":"a_verifier"}')`,
      [FORMATION],
    );

    const { body } = await lire().expect(200);

    expect(body).toContainEqual(
      expect.objectContaining({
        formation: FORMATION,
        casRefaits: 3,
        avant: 67,
        apres: 67,
        atelier: { corrections: 3, premier: 75 },
      }),
    );
  });
});
