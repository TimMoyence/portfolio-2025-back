import { ApiProperty } from '@nestjs/swagger';
import type {
  BilanEtudiant,
  QuestionDuBilan,
} from '../../../application/bilan/bilan-etudiant';
import { CorrectionDuPosteResponseDto } from './retour-etudiant.response.dto';

export class QuestionDuBilanResponseDto
  extends CorrectionDuPosteResponseDto
  implements QuestionDuBilan
{
  @ApiProperty({
    description: 'Cle d echange, jamais affichee',
    example: 'b1-01-a1-diagnostic-part',
  })
  questionId: string;

  @ApiProperty({
    description: 'Enonce lu par l etudiant, titre de l ecran d une production',
    example: 'Sur 200 clients, 40 ont payé par carte. Quelle part ?',
  })
  enonce: string;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'repris au second essai',
  })
  mention: string | null;

  @ApiProperty({
    description: 'La question accepte encore un envoi',
    example: false,
  })
  aReprendre: boolean;
}

export class BilanEtudiantResponseDto implements BilanEtudiant {
  @ApiProperty({ example: 'Proportions et pourcentages : parmi qui ?' })
  cours: string;

  @ApiProperty({ type: [QuestionDuBilanResponseDto] })
  acquis: readonly QuestionDuBilanResponseDto[];

  @ApiProperty({ type: [QuestionDuBilanResponseDto] })
  aRevoir: readonly QuestionDuBilanResponseDto[];

  @ApiProperty({
    type: [QuestionDuBilanResponseDto],
    description: 'Questions dont la correction est encore retenue',
  })
  aVenir: readonly QuestionDuBilanResponseDto[];

  @ApiProperty({ type: [QuestionDuBilanResponseDto] })
  sansReponse: readonly QuestionDuBilanResponseDto[];
}
