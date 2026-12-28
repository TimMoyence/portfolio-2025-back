import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import {
  ApiExtraModels,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import {
  ProtegeContreLesRobots,
  RoutePublique,
} from '../../../common/interfaces/security/anti-robot/formulaire-public.decorator';
import { CorrigerUnAtelierUseCase } from '../application/CorrigerUnAtelier.useCase';
import { EpreuvesDeCalcul } from '../application/EpreuvesDeCalcul';
import type { Correction } from '../domain/Correction';
import {
  MODELES_DE_LA_CORRECTION,
  SCHEMA_DE_LA_CORRECTION,
} from './dto/correction.response.dto';
import { CorrigerUnAtelierRequestDto } from './dto/corriger-un-atelier.request.dto';
import { EpreuveResponseDto } from './dto/epreuve.response.dto';

export const SOIXANTE_PAR_MINUTE = { default: { limit: 60, ttl: 60_000 } };

@ApiTags('ateliers')
@ApiNotFoundResponse({ description: 'Atelier inconnu' })
@ApiExtraModels(...MODELES_DE_LA_CORRECTION)
@Controller('ateliers')
export class AteliersController {
  constructor(
    private readonly corriger: CorrigerUnAtelierUseCase,
    private readonly epreuves: EpreuvesDeCalcul,
  ) {}

  @RoutePublique()
  @Throttle(SOIXANTE_PAR_MINUTE)
  @Get(':atelier/epreuve')
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ type: EpreuveResponseDto })
  demanderUneEpreuve(@Param('atelier') atelier: string): EpreuveResponseDto {
    return this.epreuves.emettre(atelier);
  }

  @RoutePublique()
  @Throttle(SOIXANTE_PAR_MINUTE)
  @ProtegeContreLesRobots()
  @Post(':atelier/corrections')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ schema: SCHEMA_DE_LA_CORRECTION })
  @ApiForbiddenResponse({
    description:
      'Épreuve de calcul absente, fausse, expirée, déjà utilisée ou d’un autre atelier',
  })
  corrigerUneReponse(
    @Param('atelier') atelier: string,
    @Body() dto: CorrigerUnAtelierRequestDto,
  ): Promise<Correction> {
    return this.corriger.execute({
      atelier,
      langue: dto.langue,
      reponse: dto.reponse,
      epreuve: dto.epreuve,
      solution: dto.solution,
    });
  }
}
