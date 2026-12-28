import { ApiProperty } from '@nestjs/swagger';
import { VerdictDeReponse } from '../verdict-de-reponse.decorator';
import { RetourEtudiantResponseDto } from './retour-etudiant.response.dto';

export class SubmitAnswerResponseDto extends RetourEtudiantResponseDto {
  @VerdictDeReponse()
  correcte: boolean | null;

  @ApiProperty({
    type: String,
    description:
      'Etiquette de la confusion detectee, jamais la reponse attendue',
    example: 'interet-simple',
    nullable: true,
  })
  misconception: string | null;

  @ApiProperty({
    type: String,
    description: 'Phrase ecrite pour l etudiant sur la confusion detectee',
    example:
      'Vous avez l’écart en valeur. Que représente-t-il par rapport à la valeur de départ ?',
    nullable: true,
  })
  libelleConfusion: string | null;
}
