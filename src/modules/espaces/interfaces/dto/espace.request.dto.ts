import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, ValidateIf } from 'class-validator';
import { TexteSaisi } from '../../../../common/interfaces/dto/champs/longueur-de-texte.decorator';

const LONGUEUR_MAX_DU_CLIENT = 100;
const LONGUEUR_MAX_DU_LIEN = 2048;
const LONGUEUR_MAX_DE_LA_QUESTION = 200;
const LONGUEUR_MAX_DE_LA_RECOMMANDATION = 1000;
const LONGUEUR_MAX_DU_BILAN = 5000;

const JOUR = { type: String, format: 'date', example: '2027-02-12' } as const;

export class OuvertureDEspaceRequestDto {
  @ApiProperty({ example: 'Boulangerie Exemple' })
  @TexteSaisi(1, LONGUEUR_MAX_DU_CLIENT)
  client: string;

  @ApiProperty({ ...JOUR, required: false, nullable: true })
  @IsOptional()
  @IsString()
  miseEnLigneLe?: string | null;
}

export class DateDeMiseEnLigneRequestDto {
  @ApiProperty({ ...JOUR, nullable: true })
  @ValidateIf(
    ({ miseEnLigneLe }: DateDeMiseEnLigneRequestDto) => miseEnLigneLe !== null,
  )
  @IsString()
  miseEnLigneLe: string | null;
}

export class MaquetteRequestDto {
  @ApiProperty({ example: 'https://exemple.fr/maquette' })
  @TexteSaisi(1, LONGUEUR_MAX_DU_LIEN)
  lien: string;
}

export class DecisionRequestDto {
  @ApiProperty({ example: 'Photo ou dessin en haut de page ?' })
  @TexteSaisi(1, LONGUEUR_MAX_DE_LA_QUESTION)
  question: string;

  @ApiProperty({ example: 'La photo, elle montre la boutique.' })
  @TexteSaisi(1, LONGUEUR_MAX_DE_LA_RECOMMANDATION)
  recommandation: string;
}

export class BilanRequestDto {
  @ApiProperty({ example: 'Le site est en ligne depuis lundi.' })
  @TexteSaisi(1, LONGUEUR_MAX_DU_BILAN)
  texte: string;
}
