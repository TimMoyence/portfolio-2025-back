import { Inject, Injectable, Logger } from '@nestjs/common';
import { enArrierePlan } from '../../../common/application/en-arriere-plan';
import {
  escapeHtml,
  htmlEmis,
} from '../../../common/domain/texte/nettoyage/html-escape.util';
import { estEntierPositif } from '../../../common/domain/nombres/est-entier-positif';
import { InvalidInputError } from '../../../common/domain/errors/InvalidInputError';
import { ResourceConflictError } from '../../../common/domain/errors/ResourceConflictError';
import { ResourceNotFoundError } from '../../../common/domain/errors/ResourceNotFoundError';
import {
  LOCALES_SUPPORTEES,
  type SupportedLocale,
} from '../../../common/domain/value-objects/LocaleCode';
import {
  ArticleContract,
  type ArticleIngestEnvelope,
  ArticleSlug,
  DeliveryId,
} from '../domain/contrat/article-contract';
import { avecDatesCanoniques } from '../domain/dates-canoniques';
import { enTexteSuivi } from '../domain/texte-suivi';
import {
  type ArticleDeliveryRecord,
  type ArticlePublie,
  type ArticleRecord,
  type ArticleWrite,
  ARTICLES_REPOSITORY,
  type ArticlesRepository,
  type DiffusionProgrammee,
  type LanguePubliee,
} from './articles.repository';
import { DELAI_AVANT_ENVOI_MS } from './diffusion/diffusions.repository';
import { urlDuSite, urlPubliqueDeLApi } from '../../../config/urls-publiques';
import { articlePageUrl } from './article-settings';
import {
  ANNONCES_D_INDEXATION,
  type AnnoncesDIndexation,
} from './indexation/annonces-d-indexation';

const FRAICHEUR_MAX_MS = 24 * 60 * 60_000;

function diffusionALaReception(
  publieLe: Date,
  recuLe: Date,
): DiffusionProgrammee | null {
  return recuLe.getTime() - publieLe.getTime() > FRAICHEUR_MAX_MS
    ? null
    : { envoiApres: new Date(recuLe.getTime() + DELAI_AVANT_ENVOI_MS) };
}

const FEED_LANGUAGE = { fr: 'fr-FR', en: 'en' } as const;
const FEED_DESCRIPTION = {
  fr: 'Veille IA quotidienne, sourcée et vérifiable, par Asili Design.',
  en: 'Daily sourced AI briefing by Asili Design.',
} as const;

function languesDe(
  slug: string,
  publiees: readonly LanguePubliee[],
): SupportedLocale[] {
  return LOCALES_SUPPORTEES.filter((locale) =>
    publiees.some(
      (publiee) => publiee.slug === slug && publiee.locale === locale,
    ),
  );
}

function texteXml(valeur: string): string {
  return htmlEmis(escapeHtml(valeur));
}

function descriptionRss(texte: string): string {
  return texteXml(texteXml(texte));
}

export interface ArticleListQuery {
  locale: SupportedLocale;
  tag?: string;
  cursor?: string;
  limit: number;
}

interface PageDArticles<T extends ArticleRecord> {
  items: T[];
  nextCursor: string | null;
}

export interface ArticleIngestResult {
  delivery_id: string;
  status: 'accepted';
  article_id: string;
  duplicate: boolean;
  received_at: string;
}

@Injectable()
export class ArticlesService {
  private readonly logger = new Logger(ArticlesService.name);

  constructor(
    @Inject(ARTICLES_REPOSITORY)
    private readonly articles: ArticlesRepository,
    @Inject(ANNONCES_D_INDEXATION)
    private readonly annonces: AnnoncesDIndexation,
  ) {}

  async ingest(
    payload: unknown,
    idempotencyKey: string,
    nonce: string,
  ): Promise<ArticleIngestResult> {
    const parsed = ArticleContract.safeParse(payload);
    if (!parsed.success || !idempotencyKey || idempotencyKey.length > 160) {
      throw new InvalidInputError('Invalid article payload');
    }

    const envelope = parsed.data;
    const existing = await this.articles.findDeliveryByDeliveryOrIdempotency(
      envelope.delivery_id,
      idempotencyKey,
    );
    if (existing) {
      const existingArticle = await this.articles.findArticleByRecordId(
        existing.articleRecordId,
      );
      if (
        !existingArticle ||
        existingArticle.articleId !== envelope.article.article_id ||
        existingArticle.contentSha256 !==
          envelope.article.provenance.content_sha256
      ) {
        throw new ResourceConflictError('Idempotency key already used');
      }
      return {
        delivery_id: existing.deliveryId,
        status: 'accepted',
        article_id: existingArticle.articleId,
        duplicate: true,
        received_at: existing.receivedAt.toISOString(),
      };
    }

    const nonceAlreadyUsed = await this.articles.findDeliveryByNonce(nonce);
    if (nonceAlreadyUsed) {
      throw new ResourceConflictError('Delivery already processed');
    }

    const receivedAt = new Date();
    const article = this.toEntity(envelope);
    const delivery = {
      deliveryId: envelope.delivery_id,
      idempotencyKey,
      nonce,
      status: 'accepted',
      attempts: 1,
      processedAt: receivedAt,
    } as const;

    await this.articles.saveArticleAndDelivery(
      article,
      delivery,
      diffusionALaReception(article.publishedAt, receivedAt),
    );
    enArrierePlan(
      this.annoncer(article.slug),
      'Annonce aux moteurs échouée',
      this.logger,
    );

    return {
      delivery_id: envelope.delivery_id,
      status: 'accepted',
      article_id: envelope.article.article_id,
      duplicate: false,
      received_at: receivedAt.toISOString(),
    };
  }

  private async annoncer(slug: string): Promise<void> {
    const publiees = await this.articles.languesPubliees([slug]);
    await this.annonces.annoncer(
      languesDe(slug, publiees).map((locale) => articlePageUrl(locale, slug)),
    );
  }

  async getDelivery(
    deliveryId: string,
  ): Promise<ArticleDeliveryRecord & { articleId: string }> {
    const delivery = DeliveryId.safeParse(deliveryId).success
      ? await this.articles.findDelivery(deliveryId)
      : null;
    if (!delivery) throw new ResourceNotFoundError('Delivery not found');
    const article = await this.articles.findArticleByRecordId(
      delivery.articleRecordId,
    );
    if (!article) throw new ResourceNotFoundError('Delivery not found');
    return { ...delivery, articleId: article.articleId };
  }

  async listPublished(
    query: ArticleListQuery,
  ): Promise<PageDArticles<ArticlePublie>> {
    const { items, nextCursor } = await this.lirePage(query);
    return { items: await this.avecLangues(items), nextCursor };
  }

  private async lirePage(
    query: ArticleListQuery,
  ): Promise<PageDArticles<ArticleRecord>> {
    const offset = this.decodeCursor(query.cursor);
    const rows = await this.articles.listPublished({
      locale: query.locale,
      tag: query.tag,
      offset,
      limit: query.limit + 1,
    });
    const hasNext = rows.length > query.limit;
    const items = rows.slice(0, query.limit).map(avecDatesCanoniques);
    return {
      items,
      nextCursor: hasNext ? this.encodeCursor(offset + query.limit) : null,
    };
  }

  async getPublishedBySlug(
    slug: string,
    locale: SupportedLocale,
  ): Promise<ArticlePublie> {
    const article = ArticleSlug.safeParse(slug).success
      ? await this.articles.findPublishedBySlug(slug, locale)
      : null;
    if (!article) throw new ResourceNotFoundError('Article not found');
    const [publie] = await this.avecLangues([avecDatesCanoniques(article)]);
    return publie;
  }

  private async avecLangues(
    articles: ArticleRecord[],
  ): Promise<ArticlePublie[]> {
    if (articles.length === 0) return [];
    const publiees = await this.articles.languesPubliees(
      articles.map(({ slug }) => slug),
    );
    return articles.map((article) => ({
      ...article,
      locales: languesDe(article.slug, publiees),
    }));
  }

  async feed(locale: SupportedLocale): Promise<string> {
    const { items } = await this.lirePage({ locale, limit: 24 });
    const xml = items
      .map(
        (article) =>
          `<item><title>${texteXml(article.title)}</title>` +
          `<link>${texteXml(articlePageUrl(locale, article.slug))}</link>` +
          `<guid isPermaLink="false">${texteXml(article.articleId)}</guid>` +
          `<pubDate>${article.publishedAt.toUTCString()}</pubDate>` +
          `<description>${descriptionRss(article.excerpt)}</description></item>`,
      )
      .join('');
    const lastBuild = items.reduce<Date | null>(
      (latest, article) =>
        latest === null || article.updatedAt > latest
          ? article.updatedAt
          : latest,
      null,
    );
    const selfUrl = urlPubliqueDeLApi(`articles/feed.xml?locale=${locale}`);
    return (
      '<?xml version="1.0" encoding="UTF-8"?>' +
      '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>' +
      `<title>Asili Design — Articles</title>` +
      `<link>${texteXml(urlDuSite() + '/' + locale + '/articles')}</link>` +
      `<description>${descriptionRss(FEED_DESCRIPTION[locale])}</description>` +
      `<atom:link href="${texteXml(selfUrl)}" rel="self" type="application/rss+xml"/>` +
      `<language>${FEED_LANGUAGE[locale]}</language>` +
      `<lastBuildDate>${(lastBuild ?? new Date()).toUTCString()}</lastBuildDate>` +
      `${xml}</channel></rss>`
    );
  }

  private toEntity(envelope: ArticleIngestEnvelope): ArticleWrite {
    const article =
      envelope.schema_version === '1.0'
        ? enTexteSuivi(envelope.article)
        : envelope.article;
    return {
      articleId: article.article_id,
      slug: article.slug,
      locale: article.locale,
      status: article.status,
      title: article.title,
      excerpt: article.excerpt,
      contentMarkdown: article.content_markdown,
      readingTimeMinutes: article.reading_time_minutes ?? null,
      tags: article.tags ?? [],
      sections: article.sections,
      sources: article.sources,
      provenance: article.provenance,
      seo: article.seo,
      publishedAt: new Date(article.published_at),
      updatedAt: new Date(article.updated_at),
      contentSha256: article.provenance.content_sha256,
    };
  }

  private encodeCursor(offset: number): string {
    return Buffer.from(String(offset), 'utf8').toString('base64url');
  }

  private decodeCursor(cursor: string | undefined): number {
    if (!cursor) return 0;
    const value = Number(Buffer.from(cursor, 'base64url').toString('utf8'));
    return estEntierPositif(value) ? value : 0;
  }
}
