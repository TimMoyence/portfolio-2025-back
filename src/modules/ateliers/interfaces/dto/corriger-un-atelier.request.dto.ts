import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import type { SupportedLocale } from '../../../../common/domain/value-objects/LocaleCode';
import { EntierBorne } from '../../../../common/interfaces/dto/bornes-annoncees.decorator';
import { LocaleSupportee } from '../../../../common/interfaces/dto/champs/locale-supportee.decorator';
import {
  TexteBorne,
  TexteSaisi,
} from '../../../../common/interfaces/dto/champs/longueur-de-texte.decorator';
import { ChampsAntiRobotDto } from '../../../../common/interfaces/security/anti-robot/champs-anti-robot.dto';
import {
  LONGUEUR_MAX_DE_LA_REPONSE,
  LONGUEUR_MIN_DE_LA_REPONSE,
} from '../../domain/Atelier';

const LONGUEUR_MAX_DU_JETON = 500;

export class CorrigerUnAtelierRequestDto extends ChampsAntiRobotDto {
  @LocaleSupportee()
  langue: SupportedLocale;

  @TexteSaisi(LONGUEUR_MIN_DE_LA_REPONSE, LONGUEUR_MAX_DE_LA_REPONSE)
  reponse: string;

  @ApiPropertyOptional({
    description: 'Jeton de l’épreuve de calcul, renvoyé tel quel',
  })
  @IsOptional()
  @TexteBorne(1, LONGUEUR_MAX_DU_JETON)
  epreuve?: string;

  @ApiPropertyOptional({
    description:
      'Entier n tel que SHA-256(« epreuve:n ») commence par assez de bits à zéro',
  })
  @IsOptional()
  @EntierBorne(0, Number.MAX_SAFE_INTEGER)
  solution?: number;
}
