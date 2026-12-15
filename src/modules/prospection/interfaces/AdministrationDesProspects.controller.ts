import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../../../common/interfaces/auth/roles.decorator';
import { RolesGuard } from '../../../common/interfaces/auth/roles.guard';
import { urlDuSite } from '../../../config/urls-publiques';
import { AdministrationDesProspects } from '../application/AdministrationDesProspects.service';
import {
  CodeDuProspectResponseDto,
  EnvoiDeLaLettreResponseDto,
  LigneDeSuiviResponseDto,
  PublicationDuProspectRequestDto,
} from './dto/publication-du-prospect.dto';

@ApiTags('prospection-admin')
@ApiBearerAuth()
@ApiForbiddenResponse({ description: 'Rôle admin requis' })
@UseGuards(RolesGuard)
@Roles('admin')
@Controller('prospection/admin')
export class AdministrationDesProspectsController {
  constructor(private readonly administration: AdministrationDesProspects) {}

  @Post('prospects')
  @ApiCreatedResponse({ type: CodeDuProspectResponseDto })
  @ApiConflictResponse({ description: 'Slug déjà pris par un autre SIREN' })
  async publier(
    @Body() dto: PublicationDuProspectRequestDto,
  ): Promise<CodeDuProspectResponseDto> {
    const code = await this.administration.publier({
      siren: dto.siren,
      nom: dto.nom,
      slug: dto.slug,
      urlPage: dto.url_page,
    });
    return { code };
  }

  @Post('prospects/:siren/envoi')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: EnvoiDeLaLettreResponseDto })
  @ApiNotFoundResponse({ description: 'Prospect non publié' })
  @ApiConflictResponse({ description: 'Lettre déjà marquée envoyée' })
  async marquerEnvoyee(
    @Param('siren') siren: string,
  ): Promise<EnvoiDeLaLettreResponseDto> {
    return { envoye_le: await this.administration.marquerEnvoyee(siren) };
  }

  @Get('suivi')
  @ApiOkResponse({ type: [LigneDeSuiviResponseDto] })
  async suivi(): Promise<LigneDeSuiviResponseDto[]> {
    const lignes = await this.administration.suivi();
    return lignes.map(
      ({
        prospect,
        envoyeLe,
        premierScan,
        nbVisites,
        dernierCta,
        ...reste
      }) => ({
        siren: prospect.siren,
        nom: prospect.nom,
        code: prospect.code,
        url_courte: `${urlDuSite()}/p/${prospect.code}`,
        envoye_le: envoyeLe,
        premier_scan: premierScan?.toISOString() ?? null,
        nb_visites: nbVisites,
        dernier_cta:
          dernierCta === null
            ? null
            : { canal: dernierCta.canal, le: dernierCta.le.toISOString() },
        a_rappeler_le: reste.aRappelerLe,
      }),
    );
  }
}
