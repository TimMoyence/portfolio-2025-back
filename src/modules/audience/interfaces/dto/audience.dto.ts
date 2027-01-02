import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import {
  AuPlusCaracteres,
  TexteBorne,
} from '../../../../common/interfaces/dto/champs/longueur-de-texte.decorator';
import { PERIODES, type Periode } from '../../domain/periode';
import type { BilanDAudience } from '../../domain/ports';

const LONGUEUR_MAX_D_UNE_PAGE = 2048;
const LONGUEUR_MAX_D_UN_REFERENT = 8192;

export class VueDePageRequestDto {
  @ApiProperty({ example: '/fr/offer' })
  @TexteBorne(1, LONGUEUR_MAX_D_UNE_PAGE)
  page: string;

  @ApiProperty({ required: false, example: 'https://www.google.com/' })
  @IsOptional()
  @IsString()
  @AuPlusCaracteres(LONGUEUR_MAX_D_UN_REFERENT)
  origine?: string;
}

class VuesDUnJourDto {
  @ApiProperty({ format: 'date' })
  jour: string;

  @ApiProperty({ type: 'integer' })
  vues: number;
}

class VuesDUnePageDto {
  @ApiProperty({ example: '/offer' })
  page: string;

  @ApiProperty({ type: 'integer' })
  vues: number;
}

class VuesDUneOrigineDto {
  @ApiProperty({ example: 'google.com' })
  origine: string;

  @ApiProperty({ type: 'integer' })
  vues: number;
}

export class BilanDAudienceResponseDto implements BilanDAudience {
  @ApiProperty({ enum: PERIODES })
  periode: Periode;

  @ApiProperty({ type: 'integer' })
  vues: number;

  @ApiProperty({ type: [VuesDUnJourDto] })
  parJour: VuesDUnJourDto[];

  @ApiProperty({ type: [VuesDUnePageDto] })
  parPage: VuesDUnePageDto[];

  @ApiProperty({ type: [VuesDUneOrigineDto] })
  parOrigine: VuesDUneOrigineDto[];

  @ApiProperty({ type: 'integer' })
  diagnostics: number;

  @ApiProperty({ type: 'integer' })
  messages: number;

  @ApiProperty({ type: 'integer' })
  inscriptions: number;
}
