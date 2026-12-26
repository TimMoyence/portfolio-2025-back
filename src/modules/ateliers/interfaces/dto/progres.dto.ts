import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';
import { ValeurDuContrat } from '../../../../common/interfaces/dto/valeur-du-contrat.decorator';
import {
  QUESTIONS_SERVIES,
  type QuestionServie,
} from '../../domain/progres/hypotheses';

const NOM_DES_QUESTIONS = 'QuestionServie';
const POURCENTAGE = { type: 'integer', minimum: 0, maximum: 100 } as const;

export class CasRefaitRequestDto {
  @ValeurDuContrat(QUESTIONS_SERVIES, NOM_DES_QUESTIONS)
  question: QuestionServie;

  @ApiProperty({ description: 'La première réponse était juste' })
  @IsBoolean()
  avant: boolean;

  @ApiProperty({ description: 'Le premier essai du cas refait était juste' })
  @IsBoolean()
  apres: boolean;
}

class ProgressionDto {
  @ApiProperty({ type: 'integer', minimum: 0 })
  casRefaits: number;

  @ApiPropertyOptional(POURCENTAGE)
  avant?: number;

  @ApiPropertyOptional(POURCENTAGE)
  apres?: number;
}

export class ProgresDUneQuestionDto extends ProgressionDto {
  @ApiProperty({ enum: [...QUESTIONS_SERVIES], enumName: NOM_DES_QUESTIONS })
  question: QuestionServie;
}

export class ProgresDUnAtelierDto {
  @ApiProperty({ type: 'integer', minimum: 0 })
  corrections: number;

  @ApiPropertyOptional(POURCENTAGE)
  premier?: number;

  @ApiPropertyOptional(POURCENTAGE)
  refaire?: number;
}

export class ProgresDUneFormationDto extends ProgressionDto {
  @ApiProperty()
  formation: string;

  @ApiProperty({ type: [ProgresDUneQuestionDto] })
  hypotheses: readonly ProgresDUneQuestionDto[];

  @ApiProperty({ type: ProgresDUnAtelierDto })
  atelier: ProgresDUnAtelierDto;
}
