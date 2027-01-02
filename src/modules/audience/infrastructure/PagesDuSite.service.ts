import { Inject, Injectable, Logger } from '@nestjs/common';
import { messageDErreur } from '../../../common/domain/errors/message-d-erreur';
import { parseSitemapXml } from '../../../common/infrastructure/reseau/sitemap-parser.util';
import { urlDuSite } from '../../../config/urls-publiques';
import {
  ARTICLES_REPOSITORY,
  type ArticlesRepository,
} from '../../articles/application/articles.repository';
import { pageSansLangue } from '../domain/page-vue';
import type { IPagesDuSite } from '../domain/ports';

const DUREE_D_UNE_LECTURE_MS = 3_600_000;
const DELAI_DE_REPONSE_MS = 5000;
const PAGES_MAX = 50_000;
const ARTICLE = /^\/articles\/([^/]+)$/;

@Injectable()
export class PagesDuSiteService implements IPagesDuSite {
  private readonly logger = new Logger(PagesDuSiteService.name);
  private plan: ReadonlySet<string> = new Set();
  private relireApres = 0;
  private lecture: Promise<void> | undefined;

  constructor(
    @Inject(ARTICLES_REPOSITORY)
    private readonly articles: Pick<ArticlesRepository, 'languesPubliees'>,
  ) {}

  async contient(page: string, maintenant: Date): Promise<boolean> {
    if (maintenant.getTime() >= this.relireApres) {
      this.lecture ??= this.relire(maintenant).finally(() => {
        this.lecture = undefined;
      });
      await this.lecture;
    }
    return this.plan.has(page) || this.estUnArticlePublie(page);
  }

  private async estUnArticlePublie(page: string): Promise<boolean> {
    const slug = ARTICLE.exec(page)?.[1];
    return (
      slug !== undefined &&
      (await this.articles.languesPubliees([slug])).length > 0
    );
  }

  private async relire(maintenant: Date): Promise<void> {
    try {
      this.plan = await this.lirePlan();
    } catch (erreur: unknown) {
      this.logger.warn(`Plan du site illisible: ${messageDErreur(erreur)}`);
    }
    if (this.plan.size > 0) {
      this.relireApres = maintenant.getTime() + DUREE_D_UNE_LECTURE_MS;
    }
  }

  private async lirePlan(): Promise<ReadonlySet<string>> {
    const reponse = await fetch(`${urlDuSite()}/sitemap.xml`, {
      signal: AbortSignal.timeout(DELAI_DE_REPONSE_MS),
    });
    if (!reponse.ok) throw new Error(`réponse ${reponse.status}`);
    const { urls } = parseSitemapXml(await reponse.text(), PAGES_MAX);
    if (urls.length === 0) throw new Error('aucune page');
    return new Set(urls.map((url) => pageSansLangue(new URL(url).pathname)));
  }
}
