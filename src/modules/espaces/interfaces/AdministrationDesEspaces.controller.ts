import {
  applyDecorators,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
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
import { JetonDeLienPipe } from '../../../common/interfaces/security/jeton-de-lien.pipe';
import {
  AdministrationDesEspaces,
  type EspaceSuivi,
} from '../application/AdministrationDesEspaces.service';
import {
  BilanRequestDto,
  DateDeMiseEnLigneRequestDto,
  DecisionRequestDto,
  MaquetteRequestDto,
  OuvertureDEspaceRequestDto,
} from './dto/espace.request.dto';
import {
  EspaceOuvertResponseDto,
  EspaceResponseDto,
  LienDEspaceResponseDto,
} from './dto/espace.response.dto';

const AjoutDocumente = (): MethodDecorator =>
  applyDecorators(
    ApiCreatedResponse({ type: EspaceResponseDto }),
    ApiNotFoundResponse({ description: 'Espace inconnu' }),
    ApiConflictResponse({ description: 'Espace clos' }),
  );

const IdDeLEspace = (): ParameterDecorator => Param('id', JetonDeLienPipe);

@ApiTags('espaces-admin')
@ApiBearerAuth()
@ApiForbiddenResponse({ description: 'Rôle admin requis' })
@UseGuards(RolesGuard)
@Roles('admin')
@Controller('espaces/admin')
export class AdministrationDesEspacesController {
  constructor(private readonly administration: AdministrationDesEspaces) {}

  @Get()
  @ApiOkResponse({ type: [EspaceResponseDto] })
  tous(): Promise<EspaceSuivi[]> {
    return this.administration.tous();
  }

  @Post()
  @ApiCreatedResponse({ type: EspaceOuvertResponseDto })
  ouvrir(
    @Body() { client, miseEnLigneLe = null }: OuvertureDEspaceRequestDto,
  ): Promise<EspaceOuvertResponseDto> {
    return this.administration.ouvrir({ client, miseEnLigneLe });
  }

  @Post(':id/lien')
  @ApiCreatedResponse({ type: LienDEspaceResponseDto })
  @ApiNotFoundResponse({ description: 'Espace inconnu' })
  async nouveauLien(
    @IdDeLEspace() id: string,
  ): Promise<LienDEspaceResponseDto> {
    return { lien: await this.administration.nouveauLien(id) };
  }

  @Patch(':id')
  @ApiOkResponse({ type: EspaceResponseDto })
  @ApiNotFoundResponse({ description: 'Espace inconnu' })
  @ApiConflictResponse({ description: 'Espace clos' })
  changerLaDate(
    @IdDeLEspace() id: string,
    @Body() { miseEnLigneLe }: DateDeMiseEnLigneRequestDto,
  ): Promise<EspaceSuivi> {
    return this.administration.changerLaDate(id, miseEnLigneLe);
  }

  @Post(':id/maquettes')
  @AjoutDocumente()
  ajouterUneMaquette(
    @IdDeLEspace() id: string,
    @Body() { lien }: MaquetteRequestDto,
  ): Promise<EspaceSuivi> {
    return this.administration.ajouter(id, { type: 'maquette', lien });
  }

  @Post(':id/decisions')
  @AjoutDocumente()
  ajouterUneDecision(
    @IdDeLEspace() id: string,
    @Body() { question, recommandation }: DecisionRequestDto,
  ): Promise<EspaceSuivi> {
    return this.administration.ajouter(id, {
      type: 'decision',
      question,
      recommandation,
    });
  }

  @Post(':id/bilans')
  @AjoutDocumente()
  ajouterUnBilan(
    @IdDeLEspace() id: string,
    @Body() { texte }: BilanRequestDto,
  ): Promise<EspaceSuivi> {
    return this.administration.ajouter(id, { type: 'bilan', texte });
  }

  @Delete(':id/entrees/:entreeId')
  @ApiOkResponse({ type: EspaceResponseDto })
  @ApiNotFoundResponse({ description: 'Espace ou entrée inconnus' })
  @ApiConflictResponse({ description: 'Décision validée' })
  retirer(
    @IdDeLEspace() id: string,
    @Param('entreeId', JetonDeLienPipe) entreeId: string,
  ): Promise<EspaceSuivi> {
    return this.administration.retirer(id, entreeId);
  }

  @Post(':id/cloture')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: EspaceResponseDto })
  @ApiNotFoundResponse({ description: 'Espace inconnu' })
  clore(@IdDeLEspace() id: string): Promise<EspaceSuivi> {
    return this.administration.clore(id);
  }

  @Post(':id/reouverture')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: EspaceResponseDto })
  @ApiNotFoundResponse({ description: 'Espace inconnu' })
  rouvrir(@IdDeLEspace() id: string): Promise<EspaceSuivi> {
    return this.administration.rouvrir(id);
  }
}
