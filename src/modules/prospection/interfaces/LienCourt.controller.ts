import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiFoundResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import {
  lireEnTete,
  resolveClientIp,
} from '../../../common/interfaces/security/client-ip.util';
import {
  FormulairePublic,
  LienPublic,
  RoutePublique,
} from '../../../common/interfaces/security/anti-robot/formulaire-public.decorator';
import { SuiviDesVisites } from '../application/SuiviDesVisites.service';
import { lireLeCode } from '../domain/code-court';
import type { RequeteDuVisiteur } from '../domain/evenements';
import {
  EvenementDeLaMaquetteRequestDto,
  evenementDe,
} from './dto/evenement-de-la-maquette.request.dto';
import {
  MESSAGE_TRANSMIS,
  MessageDuProspectRequestDto,
  MessageTransmisResponseDto,
} from './dto/message-du-prospect.request.dto';

const visiteurDe = (req: Request): RequeteDuVisiteur => ({
  methode: req.method,
  ip: resolveClientIp(req),
  userAgent: lireEnTete(req, 'user-agent'),
});

const saisie = (valeur: string | null | undefined): string | null =>
  valeur?.trim() ? valeur.trim() : null;

function codeConnu(brut: string): string {
  const code = lireLeCode(brut);
  if (code === null) throw new NotFoundException();
  return code;
}

@ApiTags('prospection')
@ApiNotFoundResponse({ description: 'Code court inconnu' })
@Controller('p')
export class LienCourtController {
  constructor(private readonly suivi: SuiviDesVisites) {}

  @LienPublic()
  @Get(':code')
  @ApiFoundResponse({ description: 'Redirection vers la maquette' })
  async passer(
    @Param('code') brut: string,
    @Query('s') source: unknown,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    const destination = await this.suivi.passer(
      codeConnu(brut),
      source === 'qr' ? 'qr' : 'lien',
      visiteurDe(req),
    );
    if (destination === null) throw new NotFoundException();
    res.setHeader('Cache-Control', 'no-store');
    res.redirect(HttpStatus.FOUND, destination);
  }

  @RoutePublique()
  @Post(':code/v')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Événement enregistré' })
  async recevoir(
    @Param('code') brut: string,
    @Body() dto: EvenementDeLaMaquetteRequestDto,
    @Req() req: Request,
  ): Promise<void> {
    const connu = await this.suivi.recevoir(
      codeConnu(brut),
      evenementDe(dto),
      visiteurDe(req),
    );
    if (!connu) throw new NotFoundException();
  }

  @FormulairePublic(5, ':code/message')
  @ApiCreatedResponse({ type: MessageTransmisResponseDto })
  async ecrire(
    @Param('code') brut: string,
    @Body() dto: MessageDuProspectRequestDto,
    @Req() req: Request,
  ): Promise<MessageTransmisResponseDto> {
    const connu = await this.suivi.ecrire(
      codeConnu(brut),
      {
        nom: dto.nom,
        email: saisie(dto.email),
        telephone: saisie(dto.telephone),
        message: dto.message,
      },
      visiteurDe(req),
    );
    if (!connu) throw new NotFoundException();
    return { message: MESSAGE_TRANSMIS };
  }
}
