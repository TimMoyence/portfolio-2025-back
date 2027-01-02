import {
  BadRequestException,
  ConflictException,
  Controller,
  ForbiddenException,
  Get,
  HttpException,
  NotFoundException,
  PayloadTooLargeException,
  ServiceUnavailableException,
  UnauthorizedException,
  UnprocessableEntityException,
  type INestApplication,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { buildValidEnv } from '../../../../test/factories/env.factory';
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
import { validateEnv } from '../../../config/environnement/env.validation';
import { PlanificateurDesDiffusionsService } from '../../../modules/articles/infrastructure/PlanificateurDesDiffusions.service';
import { PlanificateurDeLEntretienService } from '../../../modules/formations/infrastructure/entretien/PlanificateurDeLEntretien.service';
import { RefreshTokenCleanupService } from '../../../modules/users/infrastructure/jetons/RefreshTokenCleanup.service';
import { DomainError } from '../../domain/errors/DomainError';
import { EffacementDesProvenancesService } from '../typeorm/colonnes/EffacementDesProvenances.service';

class ErreurSansStatut extends DomainError {}

let erreurLevee: unknown;

@Controller()
class RoutesEnPanne {
  @Get('articles')
  articles(): never {
    throw erreurLevee;
  }

  @Get('health')
  sante(): never {
    throw new ServiceUnavailableException();
  }
}

async function monter(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({
    controllers: [RoutesEnPanne],
  }).compile();
  return bootstrapTestApp(moduleRef);
}

const PANNE = new Error('panne');
const executer = () => Promise.reject(PANNE);

describe('Signalement des pannes', () => {
  silenceNestLogger(['log', 'warn', 'error']);

  describe('adresse Sentry réglée', () => {
    const app = applicationDeLaSuite(monter);
    const sentry = espionnerSentry(DSN_ALLEMAND);

    const ouvrir = (chemin: string) =>
      request(serveurHttpDe(app())).get(chemin);

    it.each([
      ['une erreur imprévue', new Error('imprévue'), 500],
      ['une erreur de domaine sans statut', new ErreurSansStatut('x'), 500],
      [
        'une base injoignable',
        Object.assign(new Error('connect'), { code: 'ECONNREFUSED' }),
        503,
      ],
    ])('ALE-1 · %s part une fois à Sentry', async (_cas, erreur, statut) => {
      erreurLevee = erreur;

      await ouvrir('/api/articles').expect(statut);

      expect(sentry.fetch()).toHaveBeenCalledTimes(1);
      expect(sentry.fetch()).toHaveBeenCalledWith(
        'https://o1.ingest.de.sentry.io/api/42/envelope/',
        expect.objectContaining({ method: 'POST' }),
      );
      expect(sentry.lus()[0].transaction).toBe('GET /articles');
    });

    it.each([
      new BadRequestException(),
      new UnauthorizedException(),
      new ForbiddenException(),
      new NotFoundException(),
      new ConflictException(),
      new PayloadTooLargeException(),
      new UnprocessableEntityException(),
      new HttpException('trop', 429),
    ])('ALE-1 · un refus (%s) ne part jamais', async (refus) => {
      erreurLevee = refus;

      await ouvrir('/api/articles').expect(refus.getStatus());

      expect(sentry.fetch()).not.toHaveBeenCalled();
    });

    it('ALE-1 · la sonde de santé en 503 ne signale rien', async () => {
      await ouvrir('/api/health').expect(503);

      expect(sentry.fetch()).not.toHaveBeenCalled();
    });

    it.each([
      ['injoignable', () => Promise.reject(new Error('réseau'))],
      ['muet', () => new Promise<Response>(() => undefined)],
    ])('ALE-1 · Sentry %s ne change pas la réponse', async (_cas, envoi) => {
      erreurLevee = new Error('imprévue');
      sentry.fetch().mockImplementation(envoi);

      const { body } = await ouvrir('/api/articles').timeout(1000).expect(500);

      expect(sentry.fetch()).toHaveBeenCalledTimes(1);
      expect(body).toMatchObject({ status: 500, instance: '/api/articles' });
    });

    it.each([
      [
        'EffacementDesProvenancesService.effacer',
        () =>
          new EffacementDesProvenancesService({
            get entityMetadatas(): never {
              throw PANNE;
            },
          } as never).effacer(),
      ],
      [
        'PlanificateurDesDiffusionsService.envoyerLesDues',
        () =>
          new PlanificateurDesDiffusionsService({
            executer,
          } as never).envoyerLesDues(),
      ],
      [
        'PlanificateurDeLEntretienService.entretenir',
        () =>
          new PlanificateurDeLEntretienService({
            executer,
          } as never).entretenir(),
      ],
      [
        'RefreshTokenCleanupService.purgeExpiredTokens',
        () =>
          new RefreshTokenCleanupService({
            purgeExpired: executer,
          } as never).purgeExpiredTokens(),
      ],
    ])('ALE-1 · la tâche %s en échec est signalée', async (nom, lancer) => {
      await expect(lancer()).rejects.toBe(PANNE);

      expect(sentry.lus().map(({ transaction }) => transaction)).toEqual([
        `tâche ${nom}`,
      ]);
    });
  });

  describe('sans adresse Sentry', () => {
    const app = applicationDeLaSuite(monter);
    const sentry = espionnerSentry(undefined);

    it('ALE-1 · le serveur démarre et ne signale rien', async () => {
      erreurLevee = new Error('imprévue');

      await request(serveurHttpDe(app())).get('/api/articles').expect(500);

      expect(() => validateEnv(buildValidEnv())).not.toThrow();
      expect(sentry.fetch()).not.toHaveBeenCalled();
    });
  });

  it.each([DSN_ALLEMAND, '', undefined])(
    'ALE-1 · le serveur démarre avec l’adresse %p',
    (SENTRY_DSN) => {
      expect(() => validateEnv(buildValidEnv({ SENTRY_DSN }))).not.toThrow();
    },
  );

  it.each([
    'https://cle@o1.ingest.us.sentry.io/42',
    'https://cle@o1.ingest.sentry.io/42',
    'https://cle@de.sentry.io.exemple.fr/42',
    DSN_ALLEMAND.replace('https', 'http'),
    'https://o1.ingest.de.sentry.io/42',
    'https://cle@o1.ingest.de.sentry.io/',
    'pas une adresse',
  ])('ALE-1 · l’adresse %s empêche le démarrage', (SENTRY_DSN) => {
    expect(() => validateEnv(buildValidEnv({ SENTRY_DSN }))).toThrow(
      /SENTRY_DSN/,
    );
  });
});
