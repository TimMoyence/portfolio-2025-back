import {
  buildArticleRecord,
  createMockArticlesRepository,
} from '../../../../test/factories/diffusion/article.factory';
import type { SupportedLocale } from '../../../common/domain/value-objects/LocaleCode';
import { ArticlesService } from '../application/articles.service';
import { ArticlesController } from './articles.controller';

const BILINGUE = 'morning-brief-2026-12-20';
const SEULE = 'morning-brief-2026-12-19';

describe('ArticlesController — langues où un article est publié', () => {
  const publiees = (slug: string, ...locales: SupportedLocale[]) =>
    locales.map((locale) => ({ slug, locale }));

  function monter(langues: ReturnType<typeof publiees>) {
    const depot = createMockArticlesRepository();
    depot.languesPubliees.mockResolvedValue(langues);
    const controleur = new ArticlesController(new ArticlesService(depot));
    return { depot, controleur };
  }

  it.each<[string, SupportedLocale, SupportedLocale[], SupportedLocale[]]>([
    ['en français et en anglais', 'fr', ['fr', 'en'], ['fr', 'en']],
    [
      'en deux langues, la base rendant l anglais avant',
      'en',
      ['en', 'fr'],
      ['fr', 'en'],
    ],
    ['en français seulement', 'fr', ['fr'], ['fr']],
    ['en anglais seulement', 'en', ['en'], ['en']],
  ])(
    'ART-1 · la fiche d une édition parue %s le dit',
    async (_cas, locale, enBase, attendues) => {
      const { depot, controleur } = monter(publiees(BILINGUE, ...enBase));
      depot.findPublishedBySlug.mockResolvedValue(
        buildArticleRecord({ slug: BILINGUE, locale }),
      );

      const fiche = await controleur.getBySlug(BILINGUE, locale);

      expect(fiche).toMatchObject({ locale, locales: attendues });
      expect(depot.languesPubliees.mock.calls).toEqual([[[BILINGUE]]]);
    },
  );

  it('ART-1 · la liste donne à chaque édition ses propres langues, en une seule lecture', async () => {
    const { depot, controleur } = monter([
      ...publiees(SEULE, 'fr'),
      ...publiees(BILINGUE, 'en', 'fr'),
    ]);
    depot.listPublished.mockResolvedValue([
      buildArticleRecord({ slug: BILINGUE }),
      buildArticleRecord({ id: 'record-2', slug: SEULE }),
    ]);

    const { items } = await controleur.list({ locale: 'fr', limit: 24 });

    expect(items.map(({ slug, locales }) => [slug, locales])).toEqual([
      [BILINGUE, ['fr', 'en']],
      [SEULE, ['fr']],
    ]);
    expect(depot.languesPubliees.mock.calls).toEqual([[[BILINGUE, SEULE]]]);
  });

  it('ART-1 · une liste vide et le flux RSS ne lisent aucune langue', async () => {
    const { depot, controleur } = monter([]);
    depot.listPublished.mockResolvedValueOnce([]);

    await expect(controleur.list({ locale: 'en', limit: 24 })).resolves.toEqual(
      { items: [], next_cursor: null },
    );

    depot.listPublished.mockResolvedValueOnce([
      buildArticleRecord({ slug: BILINGUE }),
    ]);
    const reponse = { type: jest.fn().mockReturnThis(), send: jest.fn() };
    await controleur.feed('fr', reponse as never);

    expect(reponse.send).toHaveBeenCalledWith(
      expect.stringContaining(BILINGUE),
    );
    expect(depot.languesPubliees.mock.calls).toEqual([]);
  });
});
