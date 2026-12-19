import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { ResourceConflictError } from '../../../common/domain/errors/ResourceConflictError';
import type { SupportedLocale } from '../../../common/domain/value-objects/LocaleCode';
import {
  type ArticleDeliveryRecord,
  type ArticleDeliveryWrite,
  type DiffusionProgrammee,
  type ArticleRecord,
  type ArticleStatus,
  type ArticleWrite,
  type ArticlesRepository,
  type LanguePubliee,
  type PagePubliee,
} from '../application/articles.repository';
import { ArticleBroadcastEntity } from './entities/article-broadcast.entity';
import { ArticleDeliveryEntity } from './entities/article-delivery.entity';
import { ArticleEntity } from './entities/article.entity';
import { PostgresErrorClassifier } from '../../../common/infrastructure/typeorm/PostgresErrorClassifier';

@Injectable()
export class TypeOrmArticlesRepository
  extends PostgresErrorClassifier
  implements ArticlesRepository
{
  constructor(
    @InjectRepository(ArticleEntity)
    private readonly articles: Repository<ArticleEntity>,
    @InjectRepository(ArticleDeliveryEntity)
    private readonly deliveries: Repository<ArticleDeliveryEntity>,
    private readonly dataSource: DataSource,
  ) {
    super();
  }

  findDelivery(deliveryId: string): Promise<ArticleDeliveryRecord | null> {
    return this.deliveries.findOne({ where: { deliveryId } });
  }

  findDeliveryByDeliveryOrIdempotency(
    deliveryId: string,
    idempotencyKey: string,
  ): Promise<ArticleDeliveryRecord | null> {
    return this.deliveries.findOne({
      where: [{ deliveryId }, { idempotencyKey }],
    });
  }

  findDeliveryByNonce(nonce: string): Promise<ArticleDeliveryRecord | null> {
    return this.deliveries.findOne({ where: { nonce } });
  }

  findArticleByRecordId(id: string): Promise<ArticleRecord | null> {
    return this.articles.findOne({ where: { id } });
  }

  async saveArticleAndDelivery(
    article: ArticleWrite,
    delivery: ArticleDeliveryWrite,
    diffusion: DiffusionProgrammee | null = null,
  ): Promise<void> {
    try {
      await this.dataSource.transaction(async (manager) => {
        const articleRecord = await manager
          .getRepository(ArticleEntity)
          .save(this.articles.create(article));
        await manager.getRepository(ArticleDeliveryEntity).save(
          this.deliveries.create({
            ...delivery,
            articleRecordId: articleRecord.id,
          }),
        );
        if (diffusion !== null) {
          await manager.getRepository(ArticleBroadcastEntity).insert({
            articleRecordId: articleRecord.id,
            sendAfter: diffusion.envoiApres,
          });
        }
      });
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        throw new ResourceConflictError('Delivery already processed');
      }
      throw error;
    }
  }

  async listPublished(params: PagePubliee): Promise<ArticleRecord[]> {
    const builder = this.articles
      .createQueryBuilder('article')
      .where('article.status = :status', { status: 'published' })
      .andWhere('article.locale = :locale', { locale: params.locale })
      .orderBy('article.publishedAt', 'DESC')
      .addOrderBy('article.id', 'DESC')
      .skip(params.offset)
      .take(params.limit);

    if (params.tag) {
      builder.andWhere('article.tags @> :tag', {
        tag: JSON.stringify([params.tag]),
      });
    }

    return builder.getMany();
  }

  findPublishedBySlug(
    slug: string,
    locale: SupportedLocale,
  ): Promise<ArticleRecord | null> {
    return this.articles.findOne({
      where: { slug, locale, status: 'published' },
    });
  }

  languesPubliees(slugs: readonly string[]): Promise<LanguePubliee[]> {
    return this.articles.find({
      select: { slug: true, locale: true },
      where: { slug: In(slugs), status: 'published' },
    });
  }

  findByArticleId(articleId: string): Promise<ArticleRecord | null> {
    return this.articles.findOne({ where: { articleId } });
  }

  listLatest(limit: number): Promise<ArticleRecord[]> {
    return this.articles.find({
      order: { publishedAt: 'DESC', id: 'DESC' },
      take: limit,
    });
  }

  async setArticleStatus(
    articleRecordId: string,
    status: ArticleStatus,
  ): Promise<void> {
    await this.articles.update({ id: articleRecordId }, { status });
  }
}
