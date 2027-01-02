import { sousEnvironnement } from '../../../../test/helpers/depot/environnement';
import { mockAbortableFetchOnce } from '../../../../test/helpers/reseau/fetch-spy';
import { AnnoncesIndexNowService } from './AnnoncesIndexNow.service';

const PAGES = [
  'https://asilidesign.fr/fr/articles/morning-brief-2026-12-20',
  'https://asilidesign.fr/en/articles/morning-brief-2026-12-20',
];

describe('AnnoncesIndexNowService', () => {
  let appels: jest.SpiedFunction<typeof fetch>;

  beforeEach(() => {
    appels = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(null, { status: 200 }));
  });

  afterEach(() => jest.restoreAllMocks());

  function annoncer(
    site = 'https://asilidesign.fr',
    environnement = 'production',
  ): Promise<void> {
    return sousEnvironnement(
      { NODE_ENV: environnement, FRONTEND_URL: site },
      () => new AnnoncesIndexNowService().annoncer(PAGES),
    );
  }

  it.each([
    [
      'https://asilidesign.fr',
      'asilidesign.fr',
      'https://asilidesign.fr/c64276714c15e4989fdcc24675e230f9.txt',
    ],
    [
      'https://www.asilidesign.fr/',
      'www.asilidesign.fr',
      'https://www.asilidesign.fr/c64276714c15e4989fdcc24675e230f9.txt',
    ],
  ])(
    'IDX-2 · annonce les pages du site %s avec sa clé',
    async (site, host, keyLocation) => {
      await annoncer(site);

      expect(appels).toHaveBeenCalledTimes(1);
      const [adresse, envoi] = appels.mock.calls[0];
      expect(adresse).toBe('https://api.indexnow.org/indexnow');
      expect(envoi?.method).toBe('POST');
      expect(new Headers(envoi?.headers).get('content-type')).toContain(
        'application/json',
      );
      const { key, ...reste } = JSON.parse(envoi?.body as string) as {
        key: string;
      };
      expect(reste).toEqual({ host, keyLocation, urlList: PAGES });
      expect(keyLocation).toMatch(new RegExp(`/${key}\\.txt$`));
    },
  );

  it('IDX-2 · réussit sur une réponse 202, échoue en nommant une réponse 403', async () => {
    appels.mockResolvedValueOnce(new Response(null, { status: 202 }));
    await expect(annoncer()).resolves.toBeUndefined();

    appels.mockResolvedValueOnce(new Response(null, { status: 403 }));
    await expect(annoncer()).rejects.toThrow('IndexNow a répondu 403');
  });

  it('IDX-2 · abandonne au bout de cinq secondes sans réponse', async () => {
    const echeance = new AbortController();
    const delai = jest
      .spyOn(AbortSignal, 'timeout')
      .mockReturnValue(echeance.signal);
    mockAbortableFetchOnce(appels);

    const annonce = annoncer();
    echeance.abort();

    await expect(annonce).rejects.toThrow('Aborted');
    expect(delai).toHaveBeenCalledWith(5000);
  });

  it.each(['test', 'development'])(
    'IDX-2 · n appelle personne quand NODE_ENV vaut %s',
    async (environnement) => {
      await annoncer('https://asilidesign.fr', environnement);

      expect(appels).not.toHaveBeenCalled();
    },
  );
});
