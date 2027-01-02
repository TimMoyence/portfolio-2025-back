import {
  AudienceEnMemoire,
  planDuSite,
} from '../../../../test/helpers/audience/audience-en-memoire';
import { espionnerLesAvertissements } from '../../../../test/helpers/depot/avertissements';
import { createMockArticlesRepository } from '../../../../test/factories/diffusion/article.factory';
import { UA_IPHONE } from '../../../../test/helpers/prospection/montage-de-la-prospection';
import { PagesDuSiteService } from '../infrastructure/PagesDuSite.service';
import { CompterUneVueUseCase } from './CompterUneVue.useCase';

const LE_2_JANVIER = new Date('2027-01-02T10:00:00.000Z');
const PLAN = planDuSite(
  '/fr/',
  '/en/',
  '/fr/offer',
  '/en/offer',
  '/fr/contact',
);

describe('AUD-1 · une page vue ajoute un au compteur du jour', () => {
  const avertissements = espionnerLesAvertissements();
  let lireLePlan: jest.SpyInstance;

  beforeEach(() => {
    lireLePlan = jest
      .spyOn(globalThis, 'fetch')
      .mockImplementation(() => Promise.resolve(new Response(PLAN)));
  });

  afterEach(() => lireLePlan.mockRestore());

  const monter = () => {
    const audience = new AudienceEnMemoire();
    const articles = createMockArticlesRepository();
    const sut = new CompterUneVueUseCase(
      audience,
      new PagesDuSiteService(articles),
    );
    const voir = (
      page: string,
      origine?: string,
      maintenant: Date = LE_2_JANVIER,
    ) => sut.executer({ page, origine, userAgent: UA_IPHONE }, maintenant);
    return { audience, articles, voir };
  };

  it('compte deux vues du même jour, de la même page et de la même origine sur une ligne', async () => {
    const { audience, voir } = monter();

    await voir('/fr/offer', 'https://www.google.com/');
    await voir(
      '/en/offer/?utm_source=x#prix',
      'https://google.com/search?q=secret',
    );

    expect(audience.compteurs).toEqual([
      { jour: '2027-01-02', page: '/offer', origine: 'google.com', nombre: 2 },
    ]);
  });

  it('compte au jour de Paris', async () => {
    const { audience, voir } = monter();

    await voir('/fr', undefined, new Date('2027-01-02T23:30:00.000Z'));

    expect(audience.compteurs).toEqual([
      { jour: '2027-01-03', page: '/', origine: 'direct', nombre: 1 },
    ]);
  });

  it('compte un article publié il y a une minute, absent du plan', async () => {
    const { audience, articles, voir } = monter();
    articles.languesPubliees.mockImplementation(([slug]) =>
      Promise.resolve(slug === 'tout-neuf' ? [{ slug, locale: 'fr' }] : []),
    );

    await voir('/fr/articles/tout-neuf');
    await voir('/fr/articles/retire');

    expect(audience.compteurs.map(({ page }) => page)).toEqual([
      '/articles/tout-neuf',
    ]);
  });

  it.each(['/inconnue', '/login', '/espace', '/audience', '/cours/rejoindre'])(
    'n’ajoute rien pour %s',
    async (page) => {
      const { audience, voir } = monter();

      await voir(page);
      await voir('/fr/contact');

      expect(audience.compteurs.map((compteur) => compteur.page)).toEqual([
        '/contact',
      ]);
    },
  );

  it('relit le plan une fois par heure au plus, et garde sa dernière lecture en cas de panne', async () => {
    const { audience, voir } = monter();
    const apres = (minutes: number) =>
      new Date(LE_2_JANVIER.getTime() + minutes * 60_000);

    await Promise.all([voir('/fr/offer'), voir('/fr/offer')]);
    await voir('/fr/offer', undefined, apres(59));
    expect(lireLePlan).toHaveBeenCalledTimes(1);
    expect(lireLePlan).toHaveBeenCalledWith(
      'https://asilidesign.fr/sitemap.xml',
      expect.anything(),
    );

    lireLePlan.mockResolvedValue(new Response('', { status: 502 }));
    await voir('/fr/offer', undefined, apres(61));
    await voir('/fr/offer', undefined, apres(62));

    expect(lireLePlan).toHaveBeenCalledTimes(2);
    expect(audience.compteurs).toMatchObject([{ nombre: 5 }]);
    expect(avertissements()).toHaveBeenCalledTimes(1);
  });

  it('relit dès la vue suivante un plan qui n’a encore jamais été lu', async () => {
    const { audience, voir } = monter();
    lireLePlan.mockRejectedValueOnce(new TypeError('fetch failed'));

    await voir('/fr/offer');
    await voir('/fr/offer');

    expect(audience.compteurs).toMatchObject([{ nombre: 1 }]);
  });
});
