import { ApiProperty } from '@nestjs/swagger';
import type {
  CorrectionDuPoste,
  RetourEtudiant,
} from '../../../domain/cours/correction/RetourEtudiant';

export class CorrectionDuPosteResponseDto implements CorrectionDuPoste {
  @ApiProperty({
    type: String,
    nullable: true,
    description:
      'Explication de la question, null tant qu un envoi reste possible ou que la version publiee n en porte pas',
    example: '40 ÷ 200 = 0,2, soit 20 %',
  })
  calcul: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Bonne reponse, servie au meme moment que le calcul',
    example: '20 %',
  })
  bonneReponse: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Titre de la lecon qui reprend la confusion reperee',
    example: 'Proportion : la partie sur le tout',
  })
  lecon: string | null;
}

export class RetourEtudiantResponseDto
  extends CorrectionDuPosteResponseDto
  implements RetourEtudiant
{
  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Indice de 110 signes au plus, sans la bonne reponse',
    example:
      '40 est un nombre de clients. Quelle part des 200 représente-t-il ?',
  })
  indice: string | null;

  @ApiProperty({
    description: 'La question attend encore son unique second essai',
    example: true,
  })
  secondEssaiOuvert: boolean;
}
