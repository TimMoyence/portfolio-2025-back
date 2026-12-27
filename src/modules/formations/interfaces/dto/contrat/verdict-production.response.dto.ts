import { ApiProperty } from '@nestjs/swagger';
import { phraseEtudiante } from '../../../domain/cours/banque/confusions';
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

export class SubmitProductionResponseDto extends CorrectionDuPosteResponseDto {
  @ApiProperty({ example: false })
  correcte: boolean;

  @ApiProperty({
    description: 'Part des attendus justes, de 0 a 1',
    example: 0.7647,
  })
  score: number;

  @ApiProperty({ type: [DetailVerdictResponseDto] })
  details: readonly DetailVerdictResponseDto[];

  @ApiProperty({
    description:
      'Phrase ecrite pour l etudiant sur la confusion la plus frequente du detail',
    nullable: true,
    type: String,
  })
  libelleConfusion: string | null;
}
