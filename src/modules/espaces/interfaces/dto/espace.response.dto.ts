import { ApiExtraModels, ApiProperty, getSchemaPath } from '@nestjs/swagger';
import type { EspaceSuivi } from '../../application/AdministrationDesEspaces.service';
import type { CarnetServi } from '../../application/carnet-servi';

const JOUR = { type: String, format: 'date' } as const;
const JOUR_OU_NUL = { ...JOUR, nullable: true } as const;

abstract class EntreeDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty(JOUR)
  ajouteeLe: string;
}

export class EntreeMaquetteDto extends EntreeDto {
  @ApiProperty({ enum: ['maquette'] })
  type: 'maquette';

  @ApiProperty()
  lien: string;
}

export class EntreeDecisionDto extends EntreeDto {
  @ApiProperty({ enum: ['decision'] })
  type: 'decision';

  @ApiProperty()
  question: string;

  @ApiProperty()
  recommandation: string;

  @ApiProperty(JOUR_OU_NUL)
  valideeLe: string | null;

  @ApiProperty()
  aValider: boolean;
}

export class EntreeBilanDto extends EntreeDto {
  @ApiProperty({ enum: ['bilan'] })
  type: 'bilan';

  @ApiProperty()
  texte: string;
}

const ENTREES = [EntreeMaquetteDto, EntreeDecisionDto, EntreeBilanDto];

@ApiExtraModels(...ENTREES)
export class CarnetResponseDto implements CarnetServi {
  @ApiProperty()
  client: string;

  @ApiProperty(JOUR_OU_NUL)
  miseEnLigneLe: string | null;

  @ApiProperty()
  clos: boolean;

  @ApiProperty({ format: 'uri' })
  lienDeRecommandation: string;

  @ApiProperty({
    type: 'array',
    items: { oneOf: ENTREES.map((dto) => ({ $ref: getSchemaPath(dto) })) },
  })
  entrees: (EntreeMaquetteDto | EntreeDecisionDto | EntreeBilanDto)[];
}

export class EspaceResponseDto
  extends CarnetResponseDto
  implements EspaceSuivi
{
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({
    ...JOUR_OU_NUL,
    description: 'Jour après lequel un espace clos est effacé',
  })
  echeance: string | null;
}

export class LienDEspaceResponseDto {
  @ApiProperty({ example: 'https://asilidesign.fr/fr/espace#4f7ab9f3…' })
  lien: string;
}

export class EspaceOuvertResponseDto extends LienDEspaceResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;
}
