import { type PipeTransform, Query } from '@nestjs/common';
import { ApiNotFoundResponse } from '@nestjs/swagger';
import { FORME_D_UN_JETON_EMIS } from '../../domain/crypto/TokenHash';
import { MESSAGE_DE_LIEN_INVALIDE } from '../../domain/errors/auth/LienInvalideError';
import {
  FORME_D_UN_UUID,
  jetonDeLien,
  PARAMETRE_DU_JETON,
} from '../../domain/liens/lien-avec-jeton';

export const DOCUMENTATION_D_UN_JETON_DE_LIEN = {
  type: String,
  example: '4f7ab9f3f7b3d0eaa77a4b5b0dcaea31695f15de22f22e53f35b98b0aaf3112c',
  pattern: FORME_D_UN_JETON_EMIS.source,
};

export class JetonDeLienPipe implements PipeTransform<unknown, string> {
  constructor(private readonly forme: RegExp = FORME_D_UN_UUID) {}

  transform(valeur: unknown): string {
    return jetonDeLien(valeur, this.forme);
  }
}

export function JetonDuLienEnRequete(forme?: RegExp): ParameterDecorator {
  return Query(PARAMETRE_DU_JETON, new JetonDeLienPipe(forme));
}

export function RefusDeLienDocumente(): MethodDecorator {
  return ApiNotFoundResponse({ description: MESSAGE_DE_LIEN_INVALIDE });
}
