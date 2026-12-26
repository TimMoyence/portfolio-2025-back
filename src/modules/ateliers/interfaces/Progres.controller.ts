import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Roles } from '../../../common/interfaces/auth/roles.decorator';
import { RolesGuard } from '../../../common/interfaces/auth/roles.guard';
import { RoutePublique } from '../../../common/interfaces/security/anti-robot/formulaire-public.decorator';
import { CompterUnCasRefaitUseCase } from '../application/progres/CompterUnCasRefait.useCase';
import { LireLesProgresUseCase } from '../application/progres/LireLesProgres.useCase';
import { SOIXANTE_PAR_MINUTE } from './Ateliers.controller';
import {
  CasRefaitRequestDto,
  ProgresDUneFormationDto,
} from './dto/progres.dto';

@ApiTags('ateliers')
@Controller('ateliers')
export class ProgresController {
  constructor(
    private readonly compter: CompterUnCasRefaitUseCase,
    private readonly lire: LireLesProgresUseCase,
  ) {}

  @RoutePublique()
  @Throttle(SOIXANTE_PAR_MINUTE)
  @Post(':formation/progres')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Cas refait compté, sans identifiant' })
  @ApiNotFoundResponse({ description: 'Formation inconnue' })
  async compterUnCasRefait(
    @Param('formation') formation: string,
    @Body() { question, avant, apres }: CasRefaitRequestDto,
  ): Promise<void> {
    await this.compter.execute({ formation, question, avant, apres });
  }

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Get('progres')
  @Header('Cache-Control', 'no-store')
  @ApiBearerAuth()
  @ApiForbiddenResponse({ description: 'Rôle admin requis' })
  @ApiOkResponse({ type: [ProgresDUneFormationDto] })
  async lireLesProgres(): Promise<readonly ProgresDUneFormationDto[]> {
    return this.lire.execute();
  }
}
