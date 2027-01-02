import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import {
  ApiBody,
  ApiConflictResponse,
  ApiOkResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
} from '@nestjs/swagger';
import { FORME_D_UN_JETON_EMIS } from '../../../common/domain/crypto/TokenHash';
import { Public } from '../../../common/interfaces/auth/public.decorator';
import {
  DOCUMENTATION_D_UN_JETON_DE_LIEN,
  JetonDeLienPipe,
  RefusDeLienDocumente,
} from '../../../common/interfaces/security/jeton-de-lien.pipe';
import { EspaceDuClient } from '../application/EspaceDuClient.service';
import type { CarnetServi } from '../application/carnet-servi';
import { CarnetResponseDto } from './dto/espace.response.dto';

const JetonDuCorps = (): ParameterDecorator =>
  Body('jeton', new JetonDeLienPipe(FORME_D_UN_JETON_EMIS));

const CorpsAvecJeton = (): MethodDecorator =>
  ApiBody({
    schema: {
      type: 'object',
      required: ['jeton'],
      properties: {
        jeton: { ...DOCUMENTATION_D_UN_JETON_DE_LIEN, type: 'string' },
      },
    },
  });

@ApiTags('espaces')
@ApiTooManyRequestsResponse({ description: 'Trop de requetes' })
@Public()
@Controller('espaces')
export class EspaceDuClientController {
  constructor(private readonly espace: EspaceDuClient) {}

  @Post('carnet')
  @HttpCode(HttpStatus.OK)
  @CorpsAvecJeton()
  @ApiOkResponse({ type: CarnetResponseDto })
  @RefusDeLienDocumente()
  lire(@JetonDuCorps() jeton: string): Promise<CarnetServi> {
    return this.espace.lire(jeton);
  }

  @Post('decisions/:entreeId/validation')
  @HttpCode(HttpStatus.OK)
  @CorpsAvecJeton()
  @ApiOkResponse({ type: CarnetResponseDto })
  @RefusDeLienDocumente()
  @ApiConflictResponse({ description: 'Espace clos' })
  valider(
    @JetonDuCorps() jeton: string,
    @Param('entreeId') entreeId: string,
  ): Promise<CarnetServi> {
    return this.espace.valider(jeton, entreeId);
  }
}
