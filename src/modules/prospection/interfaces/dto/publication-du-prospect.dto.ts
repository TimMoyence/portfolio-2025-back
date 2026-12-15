import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import {
  EntierBorne,
  Motif,
} from '../../../../common/interfaces/dto/bornes-annoncees.decorator';
import { TexteSaisi } from '../../../../common/interfaces/dto/champs/longueur-de-texte.decorator';

export class PublicationDuProspectRequestDto {
  @IsString()
  @Motif(/^\d{9}$/)
  siren: string;

  @ApiProperty({ example: "Jardinerie Val de l'Eyre" })
  @TexteSaisi(1, 100)
  nom: string;

  @IsString()
  @Motif(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug: string;

  @IsString()
  @Motif(/^https:\/\/[^\s?#]+$/)
  url_page: string;
}

export class CodeDuProspectResponseDto {
  @ApiProperty({ example: 'jve7' })
  code: string;
}

export class EnvoiDeLaLettreResponseDto {
  @ApiProperty({ example: '2026-12-16', format: 'date' })
  envoye_le: string;
}

export class DernierCtaDto {
  @ApiProperty({ enum: ['formulaire', 'appel', 'whatsapp', 'email'] })
  canal: string;

  @ApiProperty({ format: 'date-time' })
  le: string;
}

export class LigneDeSuiviResponseDto {
  @ApiProperty() siren: string;
  @ApiProperty() nom: string;
  @ApiProperty() code: string;
  @ApiProperty() url_courte: string;
  @ApiProperty({ type: String, format: 'date', nullable: true })
  envoye_le: string | null;
  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  premier_scan: string | null;
  @EntierBorne(0)
  nb_visites: number;
  @ApiProperty({ type: DernierCtaDto, nullable: true })
  dernier_cta: DernierCtaDto | null;
  @ApiProperty({ type: String, format: 'date', nullable: true })
  a_rappeler_le: string | null;
}
