import type { SupportedLocale } from '../../../src/common/domain/value-objects/LocaleCode';
import {
  buildArticleDeliveryWrite,
  buildArticleWrite,
} from '../../factories/diffusion/article.factory';
import { describeDb } from '../../helpers/base/db-integration-datasource';
import {
  depotDesArticles,
  suiteDeLaDiffusion,
} from '../../helpers/base/diffusion-en-base';

const BILINGUE = 'morning-brief-2026-12-20';
const AUTRE = 'morning-brief-2026-12-19';
const NON_DEMANDE = 'morning-brief-2026-12-18';

describeDb('langues publiées d un article (Postgres)', () => {
  const { base } = suiteDeLaDiffusion();

  async function publier(slug: string, locale: SupportedLocale): Promise<void> {
    const livraison = `${slug}-${locale}`;
    await depotDesArticles(base()).saveArticleAndDelivery(
      buildArticleWrite({ articleId: livraison, slug, locale }),
      buildArticleDeliveryWrite({
        deliveryId: livraison,
        idempotencyKey: livraison,
        nonce: livraison,
      }),
    );
  }

  async function languesLues(): Promise<Set<string>> {
    const lues = await depotDesArticles(base()).languesPubliees([
      BILINGUE,
      AUTRE,
    ]);
    return new Set(lues.map(({ slug, locale }) => `${slug} ${locale}`));
  }

  it('ART-2 · une version retirée ne compte plus, puis revient une fois restaurée', async () => {
    await publier(BILINGUE, 'fr');
    await publier(BILINGUE, 'en');
    await publier(AUTRE, 'fr');
    await publier(NON_DEMANDE, 'fr');
    const francaises = [`${AUTRE} fr`, `${BILINGUE} fr`];
    const toutes = new Set([...francaises, `${BILINGUE} en`]);
    expect(await languesLues()).toEqual(toutes);

    const depot = depotDesArticles(base());
    const anglaise = await depot.findByArticleId(`${BILINGUE}-en`);
    await depot.setArticleStatus(anglaise!.id, 'withdrawn');
    expect(await languesLues()).toEqual(new Set(francaises));

    await depot.setArticleStatus(anglaise!.id, 'published');
    expect(await languesLues()).toEqual(toutes);
  });
});
