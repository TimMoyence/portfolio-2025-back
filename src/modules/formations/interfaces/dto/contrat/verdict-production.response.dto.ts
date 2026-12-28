import { ApiProperty, type ApiPropertyOptions } from '@nestjs/swagger';
import { phraseEtudiante } from '../../../domain/cours/banque/confusions';
import { VerdictDeReponse } from '../verdict-de-reponse.decorator';
import { CorrectionDuPosteResponseDto } from '../reponses/retour-etudiant.response.dto';

export class DetailVerdictResponseDto {
  @ApiProperty({
    description: 'Cellule, carte, ou rang et cle d une ligne de tableau',
    example: 'E3',
  })
  cle: string;

  @ApiProperty({ example: false })
  juste: boolean;

  @ApiProperty({
    nullable: true,
    type: String,
    example: phraseEtudiante('taux-valeur-facteur-cent'),
  })
  libelleConfusion: string | null;
}

export const DETAILS_DU_VERDICT = {
  type: [DetailVerdictResponseDto],
  nullable: true,
} satisfies ApiPropertyOptions;

export class SubmitProductionResponseDto extends CorrectionDuPosteResponseDto {
  @VerdictDeReponse()
  correcte: boolean | null;

  @ApiProperty({
    description:
      'Part des attendus justes, de 0 a 1, null tant que le verdict est retenu',
    example: 0.7647,
    nullable: true,
    type: Number,
  })
  score: number | null;

  @ApiProperty(DETAILS_DU_VERDICT)
  details: readonly DetailVerdictResponseDto[] | null;

  @ApiProperty({
    description:
      'Phrase ecrite pour l etudiant sur la confusion la plus frequente du detail',
    nullable: true,
    type: String,
  })
  libelleConfusion: string | null;
}
