import {
  buildArticleDeliveryRecord,
  buildArticleRecord,
  buildArticlesService,
  createMockAnnoncesDIndexation,
  createMockArticlesRepositorySansLivraison,
} from '../../../../../test/factories/diffusion/article.factory';
import { validArticleIngestEnvelope } from '../../../../../test/factories/diffusion/article-ingest.factory';
import { installerVariables } from '../../../../../test/helpers/depot/environnement';
import { espionnerLeLoggerAChaqueTest } from '../../../../../test/helpers/http/silence-nest-logger';
import { flushPromises } from '../../../../../test/helpers/temps/flush-promises';
import { ResourceConflictError } from '../../../../common/domain/errors/ResourceConflictError';
import type { SupportedLocale } from '../../../../common/domain/value-objects/LocaleCode';

const { slug } = validArticleIngestEnvelope.article;
const FRANCAISE = `https://asilidesign.fr/fr/articles/${slug}`;
const ANGLAISE = `https://asilidesign.fr/en/articles/${slug}`;
const ACCEPTEE = { status: 'accepted', duplicate: false };

describe('ArticlesService · annonce aux moteurs à la réception', () => {
  installerVariables({ FRONTEND_URL: 'https://asilidesign.fr' });
  const avertissements = espionnerLeLoggerAChaqueTest('warn');

  function monter(...publiees: SupportedLocale[]) {
    const depot = createMockArticlesRepositorySansLivraison();
    depot.languesPubliees.mockResolvedValue(
      publiees.map((locale) => ({ slug, locale })),
    );
    const annonces = createMockAnnoncesDIndexation();
    const service = buildArticlesService(depot, annonces);
    const recevoir = async (locale: SupportedLocale = 'fr') => {
      const article = { ...validArticleIngestEnvelope.article, locale };
      const recu = await service.ingest(
        { ...validArticleIngestEnvelope, article },
        'idempotence-1',
        'nonce-1',
      );
      await flushPromises();
      return recu;
    };
    return { depot, annonces, recevoir };
  }

  it.each<[string, SupportedLocale, SupportedLocale[], string[]]>([
    [
      'les deux pages quand l anglaise rejoint la française',
      'en',
      ['en', 'fr'],
      [FRANCAISE, ANGLAISE],
    ],
    [
      'la seule page française tant que l anglaise manque',
      'fr',
      ['fr'],
      [FRANCAISE],
    ],
    [
      'la seule page anglaise quand la française est retirée',
      'en',
      ['en'],
      [ANGLAISE],
    ],
  ])('IDX-1 · annonce %s', async (_cas, locale, publiees, pages) => {
    const { depot, annonces, recevoir } = monter(...publiees);

    await expect(recevoir(locale)).resolves.toMatchObject(ACCEPTEE);

    expect(annonces.annoncer.mock.calls).toEqual([[pages]]);
    expect(depot.languesPubliees.mock.invocationCallOrder[0]).toBeGreaterThan(
      depot.saveArticleAndDelivery.mock.invocationCallOrder[0],
    );
    expect(avertissements()).not.toHaveBeenCalled();
  });

  it('IDX-1 · accepte l article sans attendre une annonce ni une lecture qui ne répondent jamais', async () => {
    const sansReponse = new Promise<never>(() => undefined);
    const annonceMuette = monter('fr');
    annonceMuette.annonces.annoncer.mockReturnValue(sansReponse);
    const lectureMuette = monter();
    lectureMuette.depot.languesPubliees.mockReturnValue(sansReponse);

    await expect(annonceMuette.recevoir()).resolves.toMatchObject(ACCEPTEE);
    await expect(lectureMuette.recevoir()).resolves.toMatchObject(ACCEPTEE);

    expect(annonceMuette.annonces.annoncer.mock.calls).toHaveLength(1);
    expect(lectureMuette.depot.languesPubliees.mock.calls).toEqual([[[slug]]]);
  });

  it('IDX-1 · accepte l article et avertit quand l annonce est refusée', async () => {
    const { annonces, recevoir } = monter('fr');
    annonces.annoncer.mockRejectedValue(new Error('IndexNow a répondu 403'));

    await expect(recevoir()).resolves.toMatchObject(ACCEPTEE);

    expect(avertissements().mock.calls).toEqual([
      [expect.stringContaining('IndexNow a répondu 403')],
    ]);
  });

  it('IDX-1 · accepte l article et avertit quand ses langues ne se lisent pas', async () => {
    const { depot, annonces, recevoir } = monter();
    depot.languesPubliees.mockRejectedValue(new Error('base injoignable'));

    await expect(recevoir()).resolves.toMatchObject(ACCEPTEE);

    expect(annonces.annoncer.mock.calls).toEqual([]);
    expect(avertissements().mock.calls).toEqual([
      [expect.stringContaining('base injoignable')],
    ]);
  });

  it('IDX-1 · n annonce ni une livraison déjà reçue, ni un enregistrement en conflit', async () => {
    const { depot, annonces, recevoir } = monter('fr');
    await recevoir();
    expect(annonces.annoncer.mock.calls).toEqual([[[FRANCAISE]]]);

    depot.saveArticleAndDelivery.mockRejectedValueOnce(
      new ResourceConflictError('Article already exists'),
    );
    await expect(recevoir()).rejects.toBeInstanceOf(ResourceConflictError);

    const { article_id, provenance } = validArticleIngestEnvelope.article;
    depot.findDeliveryByDeliveryOrIdempotency.mockResolvedValue(
      buildArticleDeliveryRecord(),
    );
    depot.findArticleByRecordId.mockResolvedValue(
      buildArticleRecord({
        articleId: article_id,
        contentSha256: provenance.content_sha256,
      }),
    );
    await expect(recevoir()).resolves.toMatchObject({ duplicate: true });
    await flushPromises();

    expect(annonces.annoncer.mock.calls).toHaveLength(1);
  });
});
