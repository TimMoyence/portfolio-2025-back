import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { RoutePublique } from '../../../common/interfaces/security/anti-robot/formulaire-public.decorator';
import { ConstaterUnSiteUseCase } from '../application/ConstaterUnSite.useCase';
import { ConstatRequestDto, ConstatResponseDto } from './dto/constat.dto';

@ApiTags('audits')
@Controller('audits/constat')
export class ConstatController {
  constructor(private readonly constaterUnSite: ConstaterUnSiteUseCase) {}

  @RoutePublique()
  @Throttle({ default: { limit: 10, ttl: 3_600_000 } })
  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Mesurer trois constats sur la page d’un site, sans rien garder',
  })
  @ApiOkResponse({ type: ConstatResponseDto })
  @ApiBadRequestResponse({
    description: 'Adresse refusée ; code « site_de_tim » pour ce site',
  })
  @ApiUnprocessableEntityResponse({ description: 'Code « injoignable »' })
  async recevoir(@Body() dto: ConstatRequestDto): Promise<ConstatResponseDto> {
    return { constats: await this.constaterUnSite.executer(dto.adresse) };
  }
}
