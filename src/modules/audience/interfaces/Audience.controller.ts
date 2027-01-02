import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { Roles } from '../../../common/interfaces/auth/roles.decorator';
import { RolesGuard } from '../../../common/interfaces/auth/roles.guard';
import { RoutePublique } from '../../../common/interfaces/security/anti-robot/formulaire-public.decorator';
import { lireEnTete } from '../../../common/interfaces/security/client-ip.util';
import { CompterUneVueUseCase } from '../application/CompterUneVue.useCase';
import { LireLAudienceUseCase } from '../application/LireLAudience.useCase';
import { PERIODE_REFUSEE, PERIODES, periodeDemandee } from '../domain/periode';
import type { BilanDAudience } from '../domain/ports';
import {
  BilanDAudienceResponseDto,
  VueDePageRequestDto,
} from './dto/audience.dto';

const CENT_VINGT_PAR_MINUTE = { default: { limit: 120, ttl: 60_000 } };

@ApiTags('audience')
@Controller('audience')
export class AudienceController {
  constructor(
    private readonly compter: CompterUneVueUseCase,
    private readonly lire: LireLAudienceUseCase,
  ) {}

  @RoutePublique()
  @Throttle(CENT_VINGT_PAR_MINUTE)
  @Post('vues')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Vue reçue, sans rien du visiteur' })
  async recevoir(
    @Body() { page, origine }: VueDePageRequestDto,
    @Req() req: Request,
  ): Promise<void> {
    await this.compter.executer(
      { page, origine, userAgent: lireEnTete(req, 'user-agent') },
      new Date(),
    );
  }

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Get()
  @Header('Cache-Control', 'no-store')
  @ApiBearerAuth()
  @ApiQuery({ name: 'jours', enum: [...PERIODES] })
  @ApiBadRequestResponse({ description: PERIODE_REFUSEE })
  @ApiForbiddenResponse({ description: 'Rôle admin requis' })
  @ApiOkResponse({ type: BilanDAudienceResponseDto })
  async bilan(@Query('jours') jours: unknown): Promise<BilanDAudience> {
    return this.lire.executer(periodeDemandee(jours), new Date());
  }
}
