import { moduleUndiciSimule } from '../../../../test/helpers/reseau/fetch-spy';
import * as dns from 'node:dns/promises';
import { createServer, type Socket } from 'node:net';
import type { AddressInfo } from 'node:net';
import * as undici from 'undici';
import { buildAuditAutomationConfig } from '../../../../test/factories/audits/audit-config.factory';
import { pageDeSite } from '../../../../test/factories/audits/page-de-site.factory';
import { ipv4 } from '../../../../test/helpers/prospection/montage-de-la-prospection';
import { CibleInjoignableError } from '../../../common/domain/errors/CibleInjoignableError';
import { SelfAuditGuard } from '../domain/demande/SelfAuditGuard';
import { VisiteDePageService } from '../infrastructure/automation/collecte/page/visite-de-page.service';
import { SafeFetchService } from '../infrastructure/automation/collecte/securite/safe-fetch.service';
import { ConstaterUnSiteUseCase } from './ConstaterUnSite.useCase';

jest.mock('undici', () => moduleUndiciSimule());
jest.mock('dns/promises', () => ({ lookup: jest.fn() }));

interface PageServie {
  readonly statut?: number;
  readonly type?: string;
  readonly corps?: string;
  readonly vers?: string;
  readonly apresMs?: number;
}

const SITE = 'https://boulangerie-exemple.fr/';
const enHttp = (url: string) => url.replace('https:', 'http:');
const MO = 1_000_000;
const TROIS_POINTS = [
  { point: 'vitesse', verdict: 'a_garder', millisecondes: 0 },
  { point: 'https', verdict: 'a_garder' },
  { point: 'titre', verdict: 'a_garder' },
];
const ADRESSE_PRIVEE = ipv4(10, 0, 0, 1);
const METADONNEES = ipv4(169, 254, 169, 254);
const INJOIGNABLE = { erreur: new CibleInjoignableError() };

const laisserLire = async () => {
  for (let tour = 0; tour < 20; tour += 1) {
    await new Promise((suite) => setImmediate(suite));
  }
};

describe('CST-2 · la page lue à l’adresse saisie, en huit secondes', () => {
  const internet = new Map<string, PageServie>();
  const fetchDeTest = jest.mocked(undici.fetch);
  const resoudre = dns.lookup as unknown as jest.Mock;
  let safeFetch: SafeFetchService;
  let sut: ConstaterUnSiteUseCase;

  const servir = async (url: string): Promise<undici.Response> => {
    const page = internet.get(url);
    if (!page) throw new TypeError('fetch failed');
    const {
      apresMs = 0,
      statut = 200,
      type = 'text/html; charset=utf-8',
    } = page;
    if (apresMs > 0) await new Promise((suite) => setTimeout(suite, apresMs));
    return new undici.Response(page.corps ?? pageDeSite(), {
      status: page.vers === undefined ? statut : 301,
      headers: {
        ...(type === '' ? {} : { 'content-type': type }),
        ...(page.vers === undefined ? {} : { location: page.vers }),
      },
    });
  };

  const demandes = () => fetchDeTest.mock.calls.map(([url]) => url);

  beforeEach(() => {
    internet.clear();
    fetchDeTest.mockReset().mockImplementation((url) => servir(url as string));
    resoudre.mockReset().mockImplementation((nom: string) =>
      Promise.resolve([
        {
          address:
            nom === 'interne.exemple.fr'
              ? ADRESSE_PRIVEE
              : ipv4(93, 184, 216, 34),
          family: 4,
        },
      ]),
    );
    safeFetch = new SafeFetchService(
      buildAuditAutomationConfig({ fetchTimeoutMs: 2000 }),
    );
    const garde = new SelfAuditGuard(['asilidesign.fr']);
    sut = new ConstaterUnSiteUseCase(
      new VisiteDePageService(safeFetch, garde),
      garde,
    );
  });

  afterEach(async () => {
    jest.useRealTimers();
    await safeFetch.onModuleDestroy();
  });

  const visiter = (saisie: string) =>
    sut.executer(saisie).then(
      ({ constats }) => ({ constats }),
      (erreur: unknown) => ({ erreur }),
    );

  const constaterEnHuitSecondes = async (saisie: string) => {
    jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate'] });
    const rendu = visiter(saisie);
    for (let ecoulees = 0; ecoulees < 8000; ecoulees += 500) {
      await laisserLire();
      await jest.advanceTimersByTimeAsync(500);
    }
    return rendu;
  };

  it.each([
    'boulangerie-exemple.fr',
    enHttp(SITE),
    'boulangerie-exemple.fr:8080',
    'https://boulangerie-exemple.fr:8443/#pain',
  ])('lit la page https de « %s »', async (saisie) => {
    internet.set(SITE, {});
    internet.set(enHttp(SITE), {});

    expect(await constaterEnHuitSecondes(saisie)).toEqual({
      constats: TROIS_POINTS,
    });
    expect(demandes()).toEqual([SITE]);
  });

  it('lit le chemin saisi', async () => {
    internet.set('https://exemple.wixsite.com/boulangerie', {});

    expect(
      await constaterEnHuitSecondes('exemple.wixsite.com/boulangerie'),
    ).toEqual({ constats: TROIS_POINTS });
  });

  it.each<[string, PageServie | undefined]>([
    ['éteint', undefined],
    ['en erreur', { statut: 500 }],
    ['sans page HTML', { type: 'application/json', corps: '{}' }],
  ])('lit la page http quand le https est %s', async (_cas, https) => {
    if (https) internet.set(SITE, https);
    internet.set(enHttp(SITE), {});

    const rendu = await constaterEnHuitSecondes('boulangerie-exemple.fr');

    expect(rendu).toMatchObject({
      constats: [
        { point: 'https', verdict: 'defaut' },
        { point: 'vitesse' },
        { point: 'titre' },
      ],
    });
    expect(demandes()).toEqual([SITE, enHttp(SITE)]);
  });

  it('attend un site https lent et mesure sa dernière page seulement', async () => {
    internet.set(SITE, { vers: '/accueil', apresMs: 2500 });
    internet.set(`${SITE}accueil`, { apresMs: 5000 });

    expect(
      await constaterEnHuitSecondes('boulangerie-exemple.fr'),
    ).toMatchObject({
      constats: [
        { point: 'vitesse', verdict: 'defaut', millisecondes: 5000 },
        { point: 'https' },
        { point: 'titre' },
      ],
    });
  });

  it('lit une page de 3 Mo', async () => {
    internet.set(SITE, {
      corps: pageDeSite({
        corps: `<p>${'Pain '.repeat(400)}</p>`.repeat(1500),
      }),
    });

    expect(await constaterEnHuitSecondes('boulangerie-exemple.fr')).toEqual({
      constats: TROIS_POINTS,
    });
  });

  it.each<[string, PageServie | undefined]>([
    ['éteint', undefined],
    ['trop lourd', { corps: 'a'.repeat(5 * MO + 1) }],
    ['introuvable', { statut: 404 }],
    ['en panne', { statut: 500 }],
    ['un PDF', { type: 'application/pdf' }],
    ['sans type', { type: '' }],
    ['qui tourne en rond', { vers: '/' }],
    [
      'redirigé vers une adresse privée',
      { vers: `https://${ADRESSE_PRIVEE}/` },
    ],
    ['redirigé vers un nom interne', { vers: 'https://interne.exemple.fr/' }],
  ])('dit « injoignable » d’un site %s', async (_cas, page) => {
    if (page) {
      internet.set(SITE, page);
      internet.set(enHttp(SITE), page);
    }

    expect(await constaterEnHuitSecondes('boulangerie-exemple.fr')).toEqual(
      INJOIGNABLE,
    );
    expect(new Set(demandes())).toEqual(new Set([SITE, enHttp(SITE)]));
  });

  it('n’attend pas au-delà de huit secondes', async () => {
    internet.set(SITE, { apresMs: 8001 });

    expect(await constaterEnHuitSecondes('boulangerie-exemple.fr')).toEqual(
      INJOIGNABLE,
    );
  });

  it('compte les redirections et le repli dans les huit secondes', async () => {
    internet.set(SITE, { statut: 500, apresMs: 4500 });
    internet.set(enHttp(SITE), { apresMs: 4500 });

    expect(await constaterEnHuitSecondes('boulangerie-exemple.fr')).toEqual(
      INJOIGNABLE,
    );
  });

  it('compte la résolution du nom dans les huit secondes', async () => {
    resoudre.mockReturnValue(new Promise(() => undefined));

    expect(await constaterEnHuitSecondes('boulangerie-exemple.fr')).toEqual(
      INJOIGNABLE,
    );
  });

  it.each([ADRESSE_PRIVEE, METADONNEES, 'interne.exemple.fr'])(
    'ne visite jamais %s, et répond comme pour un site éteint',
    async (saisie) => {
      expect(await constaterEnHuitSecondes(saisie)).toEqual(INJOIGNABLE);
      expect(demandes()).toEqual([]);
    },
  );

  it.each([
    'asilidesign.fr',
    'www.asilidesign.fr',
    'maquette.asilidesign.fr',
    'https://asilidesign.fr:8080/offer',
  ])('refuse %s sans le visiter', async (saisie) => {
    expect(await constaterEnHuitSecondes(saisie)).toMatchObject({
      erreur: { code: 'site_de_tim' },
    });
    expect(demandes()).toEqual([]);
  });

  it('ne suit pas une redirection vers asilidesign.fr', async () => {
    internet.set(SITE, { vers: 'https://asilidesign.fr/' });
    internet.set(enHttp(SITE), { vers: 'https://www.asilidesign.fr/' });

    expect(await constaterEnHuitSecondes('boulangerie-exemple.fr')).toEqual(
      INJOIGNABLE,
    );
    expect(demandes()).toEqual([SITE, enHttp(SITE)]);
  });

  it('passe au http quand la connexion https ne s’établit pas', async () => {
    const ouvertes = new Set<Socket>();
    const muet = createServer((prise) => ouvertes.add(prise));
    await new Promise<void>((pret) => muet.listen(0, '127.0.0.1', pret));
    const { port } = muet.address() as AddressInfo;
    const { fetch: vraiFetch } = jest.requireActual<typeof undici>('undici');
    internet.set(enHttp(SITE), {});
    fetchDeTest.mockImplementation((url, options) =>
      url === SITE
        ? vraiFetch(`https://127.0.0.1:${port}/`, options)
        : servir(url as string),
    );

    const rendu = await visiter('boulangerie-exemple.fr');
    ouvertes.forEach((prise) => prise.destroy());
    await new Promise((ferme) => muet.close(ferme));

    expect(rendu).toMatchObject({
      constats: [{ point: 'https', verdict: 'defaut' }, {}, {}],
    });
  }, 15_000);
});
