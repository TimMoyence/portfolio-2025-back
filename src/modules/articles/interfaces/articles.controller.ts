import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiAcceptedResponse,
  ApiBody,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiProduces,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { LocaleCode } from '../../../common/domain/value-objects/LocaleCode';
import { Roles } from '../../../common/interfaces/auth/roles.decorator';
import { RolesGuard } from '../../../common/interfaces/auth/roles.guard';
import { referenceAuContrat } from '../../../common/interfaces/http/schemas-du-contrat';
import { RoutePublique } from '../../../common/interfaces/security/anti-robot/formulaire-public.decorator';
import { ArticleContract } from '../domain/contrat/article-contract';
import type { ArticlePublie } from '../application/articles.repository';
import { ArticlesService } from '../application/articles.service';
import { ArticleHmacGuard } from './article-hmac.guard';
import {
  ArticleDeliveryResponseDto,
  ArticleIngestResponseDto,
} from './dto/article-delivery.response.dto';
import { ArticleListQueryDto } from './dto/article-list.query.dto';
import {
  ArticleListResponseDto,
  PublishedArticleResponseDto,
} from './dto/article.response.dto';

const LECTURE_DU_JOURNAL = { default: { limit: 300, ttl: 60_000 } };

@ApiTags('articles')
@Controller(['articles', 'api/articles'])
export class ArticlesController {
  constructor(private readonly articles: ArticlesService) {}

  @RoutePublique()
  @Post('ingest')
  @UseGuards(ArticleHmacGuard)
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Recevoir une édition Morning-Brief signée' })
  @ApiBody({
    description:
      'Enveloppe Morning-Brief 2.0 du récit du matin (docs/contracts/article-ingest-envelope-v2.json) ; une enveloppe 1.0 est convertie en texte suivi',
    schema: referenceAuContrat(ArticleContract),
  })
  @ApiAcceptedResponse({
    description: 'Édition acceptée ou déjà reçue',
    type: ArticleIngestResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Signature machine invalide' })
  async ingest(
    @Body() payload: unknown,
    @Headers('idempotency-key') idempotencyKey: string,
    @Headers('x-morning-brief-nonce') nonce: string,
  ): Promise<ArticleIngestResponseDto> {
    return this.articles.ingest(payload, idempotencyKey, nonce);
  }

  @Get('ingest/:deliveryId')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiForbiddenResponse({ description: 'Rôle admin requis' })
  @ApiOperation({ summary: "Consulter l'état d'une livraison" })
  @ApiOkResponse({ type: ArticleDeliveryResponseDto })
  async getDelivery(
    @Param('deliveryId') deliveryId: string,
  ): Promise<ArticleDeliveryResponseDto> {
    const delivery = await this.articles.getDelivery(deliveryId);
    return {
      delivery_id: delivery.deliveryId,
      status: delivery.status,
      article_id: delivery.articleId,
      attempts: delivery.attempts,
      processed_at: delivery.processedAt?.toISOString() ?? null,
    };
  }

  @RoutePublique()
  @Get('feed.xml')
  @ApiOperation({ summary: 'Flux RSS des articles publiés' })
  @ApiProduces('application/rss+xml')
  @ApiOkResponse({ description: 'Flux RSS 2.0', schema: { type: 'string' } })
  async feed(
    @Query('locale') locale: string,
    @Res() response: Response,
  ): Promise<void> {
    const xml = await this.articles.feed(LocaleCode.resolve(locale).value);
    response.type('application/rss+xml').send(xml);
  }

  @RoutePublique()
  @Throttle(LECTURE_DU_JOURNAL)
  @Get()
  @ApiOperation({ summary: 'Lister les articles publiés' })
  @ApiOkResponse({
    description: 'Liste paginée des articles',
    type: ArticleListResponseDto,
  })
  async list(
    @Query() query: ArticleListQueryDto,
  ): Promise<ArticleListResponseDto> {
    const result = await this.articles.listPublished({
      locale: query.locale,
      tag: query.tag,
      cursor: query.cursor,
      limit: query.limit,
    });
    return {
      items: result.items.map((article) => this.publicArticle(article)),
      next_cursor: result.nextCursor,
    };
  }

  @RoutePublique()
  @Throttle(LECTURE_DU_JOURNAL)
  @Get(':slug')
  @ApiOperation({ summary: 'Lire un article publié' })
  @ApiOkResponse({
    description: 'Article publié normalisé',
    type: PublishedArticleResponseDto,
  })
  async getBySlug(
    @Param('slug') slug: string,
    @Query('locale') locale: string,
  ): Promise<PublishedArticleResponseDto> {
    return this.publicArticle(
      await this.articles.getPublishedBySlug(
        slug,
        LocaleCode.resolve(locale).value,
      ),
    );
  }

  private publicArticle(article: ArticlePublie): PublishedArticleResponseDto {
    return {
      article_id: article.articleId,
      slug: article.slug,
      locale: article.locale,
      locales: article.locales,
      title: article.title,
      excerpt: article.excerpt,
      content_markdown: article.contentMarkdown,
      reading_time_minutes: article.readingTimeMinutes,
      tags: article.tags,
      sections: article.sections,
      sources: article.sources,
      provenance: article.provenance,
      seo: article.seo,
      published_at: article.publishedAt.toISOString(),
      updated_at: article.updatedAt.toISOString(),
    };
  }
}
