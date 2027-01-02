import { Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
} from '@nestjs/swagger';
import { RoutesAdmin } from '../../../common/interfaces/auth/routes-admin.decorator';
import { ArticleModerationService } from '../application/article-moderation.service';
import { ArticleModerationResponseDto } from './dto/article-moderation.response.dto';

@RoutesAdmin('articles')
export class ArticleModerationController {
  constructor(private readonly moderation: ArticleModerationService) {}

  @Get('articles')
  @ApiOperation({ summary: 'Derniers articles et leur statut' })
  @ApiOkResponse({
    description: 'Articles publiés ou retirés',
    type: [ArticleModerationResponseDto],
  })
  list(): Promise<ArticleModerationResponseDto[]> {
    return this.moderation.list();
  }

  @Post(':articleId/withdraw')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retirer un article du site' })
  @ApiOkResponse({ type: ArticleModerationResponseDto })
  @ApiNotFoundResponse({ description: 'Article inconnu' })
  withdraw(
    @Param('articleId') articleId: string,
  ): Promise<ArticleModerationResponseDto> {
    return this.moderation.withdraw(articleId);
  }

  @Post(':articleId/restore')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Republier un article retiré' })
  @ApiOkResponse({ type: ArticleModerationResponseDto })
  @ApiNotFoundResponse({ description: 'Article inconnu' })
  restore(
    @Param('articleId') articleId: string,
  ): Promise<ArticleModerationResponseDto> {
    return this.moderation.restore(articleId);
  }
}
