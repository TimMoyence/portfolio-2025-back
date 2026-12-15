import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, ValidateBy } from 'class-validator';
import { estRenseigne } from '../../../../common/domain/texte/formats/est-renseigne';
import { MOTIF_D_UNE_ADRESSE_EMAIL } from '../../../../common/domain/value-objects/EmailAddress';
import { Motif } from '../../../../common/interfaces/dto/bornes-annoncees.decorator';
import {
  Rogne,
  TexteSaisi,
} from '../../../../common/interfaces/dto/champs/longueur-de-texte.decorator';
import { TelephoneOptionnel } from '../../../../common/interfaces/dto/champs/telephone.decorator';
import { ChampsAntiRobotDto } from '../../../../common/interfaces/security/anti-robot/champs-anti-robot.dto';

const SANS_COORDONNEE = 'Indiquez un téléphone ou un e-mail';

const EMAIL_OU_RIEN = new RegExp(`^$|${MOTIF_D_UNE_ADRESSE_EMAIL.source}`);

const CoordonneeExigee = (): PropertyDecorator =>
  ValidateBy({
    name: 'coordonneeExigee',
    validator: {
      validate: (_valeur, args) => {
        const saisie = args?.object as MessageDuProspectRequestDto;
        return estRenseigne(saisie.email) || estRenseigne(saisie.telephone);
      },
      defaultMessage: () => SANS_COORDONNEE,
    },
  });

export class MessageDuProspectRequestDto extends ChampsAntiRobotDto {
  @ApiProperty({ example: 'Marie' })
  @TexteSaisi(1, 100)
  nom: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @Rogne()
  @IsString()
  @Motif(EMAIL_OU_RIEN, {
    message: ({ property }) => `${property} must be an email`,
  })
  email?: string | null;

  @TelephoneOptionnel('06 12 34 56 78')
  telephone?: string | null;

  @ApiProperty({ example: 'Rappelez-moi', description: SANS_COORDONNEE })
  @TexteSaisi(1, 2000)
  @CoordonneeExigee()
  message: string;
}

export const MESSAGE_TRANSMIS = 'Message transmis';

export class MessageTransmisResponseDto {
  @ApiProperty({ example: MESSAGE_TRANSMIS })
  message: string;
}
