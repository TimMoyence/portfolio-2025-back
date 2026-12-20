import type { Type } from '@nestjs/common';
import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import type {
  AvisSurUnCritere,
  Correction,
  EtatDUnCritere,
} from '../../domain/Correction';

class CritereDto {
  @ApiProperty({ description: 'Identifiant, le même dans les deux langues' })
  id: string;

  @ApiProperty({ description: 'Intitulé dans la langue de la page' })
  intitule: string;
}

class CritereReussiDto extends CritereDto {
  @ApiProperty({ enum: ['reussi'] })
  etat: 'reussi';

  @ApiProperty({ description: 'Passage de la réponse, tel qu’il a été écrit' })
  citation: string;
}

class CritereARevoirDto extends CritereDto {
  @ApiProperty({ enum: ['a_revoir'] })
  etat: 'a_revoir';

  @ApiProperty({ description: 'Ce qui manque, dans la langue de la page' })
  conseil: string;
}

class CritereAVerifierDto extends CritereDto {
  @ApiProperty({ enum: ['a_verifier'] })
  etat: 'a_verifier';
}

const varianteSelon = (
  propertyName: string,
  modeles: Readonly<Record<string, Type<unknown>>>,
) => ({
  oneOf: Object.values(modeles).map((modele) => ({
    $ref: getSchemaPath(modele),
  })),
  discriminator: {
    propertyName,
    mapping: Object.fromEntries(
      Object.entries(modeles).map(([valeur, modele]) => [
        valeur,
        getSchemaPath(modele),
      ]),
    ),
  },
});

const CRITERES = {
  reussi: CritereReussiDto,
  a_revoir: CritereARevoirDto,
  a_verifier: CritereAVerifierDto,
} as const satisfies Record<EtatDUnCritere, Type<unknown>>;

class CorrectionRendueDto {
  @ApiProperty({ enum: ['corrigee'] })
  statut: 'corrigee';

  @ApiProperty({
    type: 'array',
    items: varianteSelon('etat', CRITERES),
  })
  criteres: readonly AvisSurUnCritere[];

  @ApiProperty({
    type: [String],
    description: 'Phrases adressées au correcteur, non lues par l’IA',
  })
  passagesEcartes: readonly string[];
}

class CorrectionIndisponibleDto {
  @ApiProperty({ enum: ['indisponible'] })
  statut: 'indisponible';
}

const CORRECTIONS = {
  corrigee: CorrectionRendueDto,
  indisponible: CorrectionIndisponibleDto,
} as const satisfies Record<Correction['statut'], Type<unknown>>;

export const MODELES_DE_LA_CORRECTION = [
  ...Object.values(CRITERES),
  ...Object.values(CORRECTIONS),
];

export const SCHEMA_DE_LA_CORRECTION = varianteSelon('statut', CORRECTIONS);
