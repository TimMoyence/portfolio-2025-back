import {
  ApiExtraModels,
  ApiProperty,
  ApiPropertyOptional,
  ApiSchema,
  getSchemaPath,
} from '@nestjs/swagger';
import { IsIn, IsString, ValidateIf } from 'class-validator';
import { EntierBorne } from '../../../../common/interfaces/dto/bornes-annoncees.decorator';
import { TexteSaisi } from '../../../../common/interfaces/dto/champs/longueur-de-texte.decorator';
import {
  type Canal,
  CANAUX_DE_CONTACT,
  DUREE_MAX_D_UN_EVENEMENT_S,
  type EvenementDeLaMaquette,
  LONGUEUR_MAX_D_UNE_SECTION,
} from '../../domain/evenements';

const DUREE = {
  type: 'integer',
  minimum: 0,
  maximum: DUREE_MAX_D_UN_EVENEMENT_S,
} as const;

class EvenementVisiteDto {
  @ApiProperty({ enum: ['visite'] })
  type: 'visite';

  @ApiProperty(DUREE)
  duree_s: number;
}

class EvenementFinVideoDto {
  @ApiProperty({ enum: ['fin_video'] })
  type: 'fin_video';

  @ApiProperty(DUREE)
  duree_s: number;
}

class EvenementSectionVueDto {
  @ApiProperty({ enum: ['section_vue'] })
  type: 'section_vue';

  @ApiProperty({ minLength: 1, maxLength: LONGUEUR_MAX_D_UNE_SECTION })
  section: string;

  @ApiProperty(DUREE)
  duree_s: number;
}

class EvenementClicCtaDto {
  @ApiProperty({ enum: ['clic_cta'] })
  type: 'clic_cta';

  @ApiProperty({ enum: CANAUX_DE_CONTACT })
  canal: Canal;

  @ApiProperty(DUREE)
  duree_s: number;
}

const VARIANTES = {
  visite: EvenementVisiteDto,
  fin_video: EvenementFinVideoDto,
  section_vue: EvenementSectionVueDto,
  clic_cta: EvenementClicCtaDto,
} as const;

type TypeDEvenementDeLaMaquette = keyof typeof VARIANTES;
const TYPES_D_EVENEMENT = Object.keys(
  VARIANTES,
) as TypeDEvenementDeLaMaquette[];

const VARIANTES_DISCRIMINEES = {
  description: 'Événement envoyé par la maquette, discriminé par type',
  oneOf: Object.values(VARIANTES).map((variante) => ({
    $ref: getSchemaPath(variante),
  })),
  discriminator: {
    propertyName: 'type',
    mapping: Object.fromEntries(
      Object.entries(VARIANTES).map(([type, variante]) => [
        type,
        getSchemaPath(variante),
      ]),
    ),
  },
};

@ApiExtraModels(...Object.values(VARIANTES))
@ApiSchema(VARIANTES_DISCRIMINEES)
export class EvenementDeLaMaquetteRequestDto {
  @ApiProperty({ enum: TYPES_D_EVENEMENT })
  @IsString()
  @IsIn(TYPES_D_EVENEMENT)
  type: TypeDEvenementDeLaMaquette;

  @ApiPropertyOptional({ description: 'Obligatoire pour section_vue' })
  @ValidateIf(
    (dto: EvenementDeLaMaquetteRequestDto) => dto.type === 'section_vue',
  )
  @TexteSaisi(1, LONGUEUR_MAX_D_UNE_SECTION)
  section?: string;

  @ApiPropertyOptional({
    enum: CANAUX_DE_CONTACT,
    description: 'Obligatoire pour clic_cta',
  })
  @ValidateIf((dto: EvenementDeLaMaquetteRequestDto) => dto.type === 'clic_cta')
  @IsIn(CANAUX_DE_CONTACT)
  canal?: Canal;

  @EntierBorne(0, DUREE_MAX_D_UN_EVENEMENT_S)
  duree_s: number;
}

export function evenementDe({
  type,
  section,
  canal,
  duree_s: dureeS,
}: EvenementDeLaMaquetteRequestDto): EvenementDeLaMaquette {
  if (type === 'section_vue') return { type, section: section ?? '', dureeS };
  if (type === 'clic_cta')
    return { type, canal: canal ?? 'formulaire', dureeS };
  return { type, dureeS };
}
