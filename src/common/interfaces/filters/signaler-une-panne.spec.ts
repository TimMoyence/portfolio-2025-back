import { createHttpExecutionContext } from '../../../../test/factories/execution-context.factory';
import {
  DSN_ALLEMAND,
  espionnerSentry,
} from '../../../../test/helpers/reseau/signalements';
import { signalerUnePanne } from './signaler-une-panne';

describe('signalerUnePanne', () => {
  const sentry = espionnerSentry(DSN_ALLEMAND);

  const signalerSur = (statut: number, path?: string) =>
    signalerUnePanne(
      new Error('x'),
      statut,
      createHttpExecutionContext({
        method: 'GET',
        url: '/api/articles/mon-article?token=secret',
        ...(path === undefined ? {} : { route: { path } }),
      }),
    );

  it('se tait à 499 et parle à 500', () => {
    signalerSur(499, '/api/articles');
    expect(sentry.fetch()).not.toHaveBeenCalled();

    signalerSur(500, '/api/articles');
    expect(sentry.lus()[0].transaction).toBe('GET /articles');
  });

  it.each(['', '/'])(
    'sans préfixe d’API (« %s »), la sonde se tait et la route garde sa barre',
    (prefixe) => {
      process.env.API_PREFIX = prefixe;

      signalerSur(503, '/health');
      expect(sentry.fetch()).not.toHaveBeenCalled();

      signalerSur(500, '/articles/:slug');
      expect(sentry.lus()[0].transaction).toBe('GET /articles/:slug');
    },
  );

  it('ne recopie jamais l’adresse quand la route est inconnue', () => {
    signalerSur(500);

    expect(sentry.lus()[0].transaction).toBe('GET (route inconnue)');
    expect(sentry.bruts()[0]).not.toContain('mon-article');
  });
});
