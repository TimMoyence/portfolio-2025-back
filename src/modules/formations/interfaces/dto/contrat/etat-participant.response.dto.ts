import { ApiExtraModels, ApiProperty } from '@nestjs/swagger';
import type {
  EtatParticipant,
  EtatPulse,
} from '../../../domain/contrats/pilotage';
import { ETATS_PULSE } from '../../../domain/contrats/pilotage';
import type { ValeurReponse } from '../../../domain/contrats/resultats';
import {
  MODELES_DE_PRODUCTION,
  SCHEMAS_DE_PRODUCTION,
} from './submit-production.request.dto';
import { ParticipantDeSeanceResponseDto } from '../participants/participant-de-seance.response.dto';
import { ReferenceOuNul } from '../../../../../common/interfaces/dto/reference-ou-nul.decorator';
import type { AnswerValue } from '../../../domain/notation/GradingCore';
import { RetourEtudiantResponseDto } from '../reponses/retour-etudiant.response.dto';
import { VerdictDeReponse } from '../verdict-de-reponse.decorator';
import { DetailVerdictResponseDto } from './verdict-production.response.dto';
import { EtatDesEnigmesResponseDto } from './defis/tentative-enigme.response.dto';

export class SecondEssaiResponseDto {
  @ApiProperty({
    description: 'Nombre, identifiant d option ou « je ne sais pas »',
    oneOf: [{ type: 'number' }, { type: 'string' }],
    example: 20,
  })
  valeur: AnswerValue;

  @ApiProperty({ example: true })
  correcte: boolean;
}

@ApiExtraModels(...MODELES_DE_PRODUCTION, SecondEssaiResponseDto)
export class ReponseParticipantResponseDto extends RetourEtudiantResponseDto {
  @ApiProperty({ example: 'b2-01-a4-feuille-canaux' })
  questionId: string;

  @ApiProperty({
    description:
      'Valeur enregistree : nombre, texte ou identifiant d option, « je ne sais pas » ou production',
    oneOf: [{ type: 'number' }, { type: 'string' }, ...SCHEMAS_DE_PRODUCTION],
  })
  valeur: ValeurReponse;

  @VerdictDeReponse()
  correcte: boolean | null;

  @ApiProperty({
    description: 'Score d une production, null pour une question fermee',
    nullable: true,
    type: Number,
    example: 0.7647,
  })
  score: number | null;

  @ApiProperty({ type: [DetailVerdictResponseDto], nullable: true })
  details: readonly DetailVerdictResponseDto[] | null;

  @ApiProperty({ nullable: true, type: String })
  libelleConfusion: string | null;

  @ReferenceOuNul(
    [SecondEssaiResponseDto],
    'Seconde reponse, gardee a part de la premiere',
  )
  secondEssai: SecondEssaiResponseDto | null;
}

export class ReponseLibreParticipantResponseDto {
  @ApiProperty({ example: 'b2-01-a1-diagnostic:rappel' })
  activityId: string;

  @ApiProperty({ example: 'Un taux se calcule sur la valeur de départ.' })
  response: string;
}

export class JalonParticipantResponseDto {
  @ApiProperty({ example: 'b2-01-jalon-1' })
  sondageId: string;

  @ApiProperty({ enum: ETATS_PULSE, enumName: 'EtatPulse', example: 'ca-va' })
  etat: EtatPulse;
}

export class EnigmeResolueResponseDto {
  @ApiProperty({ example: 'enigme-1' })
  enigmeId: string;

  @ApiProperty({ example: '7' })
  fragment: string;
}

export class EnigmesParticipantResponseDto extends EtatDesEnigmesResponseDto {
  @ApiProperty({ example: 'b2-01-a6-coffre' })
  parcoursId: string;

  @ApiProperty({ type: [EnigmeResolueResponseDto] })
  resolues: readonly EnigmeResolueResponseDto[];

  @ApiProperty({
    type: 'object',
    additionalProperties: { type: 'number' },
    description: 'Tentatives restantes par enigme ouverte',
    example: { 'enigme-2': 9 },
  })
  tentativesRestantes: Record<string, number>;
}

export class DefiParticipantResponseDto {
  @ApiProperty({ example: 'b2-01-a5-defi-recommandation' })
  defiId: string;

  @ApiProperty({ example: 'Renforcer la marketplace.' })
  premiereTentative: string;
}

export class RappelsServisResponseDto {
  @ApiProperty({ type: [String], example: ['b2-01-r-compensation'] })
  questionIds: readonly string[];
}

export class EtatParticipantResponseDto
  extends ParticipantDeSeanceResponseDto
  implements EtatParticipant
{
  @ApiProperty({
    type: 'integer',
    minimum: 0,
    maximum: Number.MAX_SAFE_INTEGER,
    example: 7,
  })
  revision: number;

  @ApiProperty({ type: [ReponseParticipantResponseDto] })
  reponses: readonly ReponseParticipantResponseDto[];

  @ApiProperty({ type: [ReponseLibreParticipantResponseDto] })
  reponsesLibres: readonly ReponseLibreParticipantResponseDto[];

  @ApiProperty({ type: [JalonParticipantResponseDto] })
  jalons: readonly JalonParticipantResponseDto[];

  @ApiProperty({ type: [EnigmesParticipantResponseDto] })
  enigmes: readonly EnigmesParticipantResponseDto[];

  @ApiProperty({ type: [DefiParticipantResponseDto] })
  defis: readonly DefiParticipantResponseDto[];

  @ApiProperty({ type: RappelsServisResponseDto })
  rappels: RappelsServisResponseDto;
}
