import { Controller, Get, Post, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import {
  applicationDeLaSuite,
  bootstrapTestApp,
  serveurHttpDe,
} from '../../../../test/helpers/http/nest-test-app';
import {
  DSN_ALLEMAND,
  espionnerSentry,
} from '../../../../test/helpers/http/signalements';
import { silenceNestLogger } from '../../../../test/helpers/http/silence-nest-logger';
import { EffacementDesProvenancesService } from '../typeorm/colonnes/EffacementDesProvenances.service';

let erreurLevee: unknown;

@Controller()
class RoutesEnPanne {
  @Post('contacts')
  contacts(): never {
    throw erreurLevee;
  }

  @Get('articles/:slug')
  article(): never {
    throw erreurLevee;
  }
}

async function monter(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({
    controllers: [RoutesEnPanne],
  }).compile();
  return bootstrapTestApp(moduleRef);
}

const DONNEES = [
  'jean@x.fr',
  'boulangerie-exemple.fr',
  'jeton-secret',
  'biscuit-secret',
  'NavigateurDeJean',
  '203.0.113.7',
  'mon-article',
];

describe('Signalement sans donnée personnelle', () => {
  silenceNestLogger(['log', 'warn', 'error']);
  const app = applicationDeLaSuite(monter);
  const sentry = espionnerSentry(DSN_ALLEMAND);

  const attendreSansDonnee = () => {
    expect(sentry.bruts()).toHaveLength(1);
    for (const donnee of DONNEES) {
      expect(sentry.bruts()[0]).not.toContain(donnee);
    }
  };

  const ecrireUnMessage = () =>
    request(serveurHttpDe(app()))
      .post('/api/contacts?token=jeton-secret')
      .set('Cookie', 'session=biscuit-secret')
      .set('User-Agent', 'NavigateurDeJean')
      .set('X-Forwarded-For', '203.0.113.7')
      .send({ email: 'jean@x.fr' })
      .expect(500);

  it('ALE-2 · seuls le type, la pile et la route partent', async () => {
    erreurLevee = new TypeError('jean@x.fr introuvable', {
      cause: new Error('boulangerie-exemple.fr ne répond pas'),
    });

    await ecrireUnMessage();

    attendreSansDonnee();
    const [signalement] = sentry.lus();
    expect(new Set(Object.keys(signalement))).toEqual(
      new Set([
        'environment',
        'event_id',
        'exception',
        'level',
        'platform',
        'timestamp',
        'transaction',
      ]),
    );
    expect(signalement.transaction).toBe('POST /contacts');
    expect(signalement.exception.values).toHaveLength(1);
    const [{ type, stacktrace, ...reste }] = signalement.exception.values;
    expect(type).toBe('TypeError');
    expect(reste).toEqual({});
    expect(stacktrace.frames).toContainEqual(
      expect.objectContaining({
        filename: expect.stringContaining(
          'signalement-sans-donnee.spec.ts',
        ) as string,
        lineno: expect.any(Number) as number,
      }),
    );
  });

  it.each([
    'première ligne\n    at jean@x.fr (/boulangerie-exemple.fr:1:2)',
    '    at lire (/jeton-secret:1:2)\n    at lire (/biscuit-secret:3:4)',
  ])(
    'ALE-2 · un message qui imite une pile ne part pas (%j)',
    async (message) => {
      erreurLevee = new Error(message);

      await ecrireUnMessage();

      attendreSansDonnee();
      expect(sentry.lus()[0].exception.values[0].type).toBe('Error');
    },
  );

  it('ALE-2 · un message réécrit après coup retient toute la pile', async () => {
    const erreur = new Error('a\n    at lire (/jeton-secret:1:2)');
    expect(erreur.stack).toContain('/jeton-secret');
    erreur.message = 'autre';
    erreurLevee = erreur;

    await ecrireUnMessage();

    attendreSansDonnee();
    expect(sentry.lus()[0].exception.values[0].stacktrace.frames).toEqual([]);
  });

  it('ALE-2 · un nom d’erreur recopié d’une saisie ne part pas', async () => {
    erreurLevee = Object.assign(new Error('x'), { name: 'jean@x.fr' });

    await ecrireUnMessage();

    attendreSansDonnee();
    expect(sentry.lus()[0].exception.values[0].type).toBe('inconnu');
  });

  it('ALE-2 · la route part en modèle, sans la page lue', async () => {
    erreurLevee = new Error('mon-article');

    await request(serveurHttpDe(app()))
      .get('/api/articles/mon-article')
      .expect(500);

    attendreSansDonnee();
    expect(sentry.lus()[0].transaction).toBe('GET /articles/:slug');
  });

  it('ALE-2 · une tâche planifiée part avec son nom, sans message', async () => {
    const tache = new EffacementDesProvenancesService({
      get entityMetadatas(): never {
        throw new RangeError('jean@x.fr');
      },
    } as never);

    await expect(tache.effacer()).rejects.toThrow(RangeError);

    attendreSansDonnee();
    const [{ transaction, exception }] = sentry.lus();
    expect(transaction).toBe('tâche EffacementDesProvenancesService.effacer');
    expect(exception.values[0].type).toBe('RangeError');
    expect(exception.values[0].stacktrace.frames.length).toBeGreaterThan(0);
  });

  it('ALE-2 · un texte levé part comme « inconnu », sans le texte', async () => {
    erreurLevee = 'jean@x.fr';

    await ecrireUnMessage();

    attendreSansDonnee();
    expect(sentry.lus()[0].exception.values).toEqual([
      { type: 'inconnu', stacktrace: { frames: [] } },
    ]);
  });
});
