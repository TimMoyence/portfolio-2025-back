import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TexteSaisi } from '../../../../common/interfaces/dto/champs/longueur-de-texte.decorator';
import { ValeurDuContrat } from '../../../../common/interfaces/dto/valeur-du-contrat.decorator';
import {
  POINTS_DU_CONSTAT,
  VERDICTS_DU_CONSTAT,
  type Constat,
  type PointDuConstat,
  type PointMesure,
} from '../../domain/constat/constat';

export class ConstatRequestDto {
  @ApiProperty({ example: 'boulangerie-exemple.fr' })
  @TexteSaisi(1, 200)
  adresse: string;
}

export class PointDuConstatDto implements PointMesure {
  @ValeurDuContrat(POINTS_DU_CONSTAT, 'PointDuConstat')
  point: PointDuConstat;

  @ValeurDuContrat(VERDICTS_DU_CONSTAT, 'VerdictDuConstat')
  verdict: PointMesure['verdict'];

  @ApiPropertyOptional({
    type: 'integer',
    description: 'Temps de réponse, pour la vitesse seulement',
  })
  millisecondes?: number;
}

export class ConstatResponseDto implements Constat {
  @ApiProperty({
    example: 'boulangerie-exemple.fr',
    description: 'Nom du site à afficher, accents compris',
  })
  nom: string;

  @ApiProperty({ type: [PointDuConstatDto], minItems: 3, maxItems: 3 })
  constats: readonly PointDuConstatDto[];
}
