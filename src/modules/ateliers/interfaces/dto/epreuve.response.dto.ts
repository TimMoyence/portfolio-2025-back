import { ApiProperty } from '@nestjs/swagger';

export class EpreuveResponseDto {
  @ApiProperty({
    description:
      'Jeton signé, valable dix minutes et une seule fois, à renvoyer tel quel',
  })
  jeton: string;

  @ApiProperty({
    type: 'integer',
    minimum: 1,
    maximum: 32,
    description:
      'Nombre de bits à zéro attendus en tête de SHA-256(« jeton:solution »)',
  })
  difficulte: number;
}
