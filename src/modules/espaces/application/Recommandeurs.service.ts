import { Inject, Injectable } from '@nestjs/common';
import { FORME_D_UN_UUID } from '../../../common/domain/liens/lien-avec-jeton';
import { ESPACES_REPOSITORY, type IEspacesRepository } from '../domain/ports';

@Injectable()
export class Recommandeurs {
  constructor(
    @Inject(ESPACES_REPOSITORY) private readonly depot: IEspacesRepository,
  ) {}

  async nomDe(code: unknown): Promise<string | null> {
    if (typeof code !== 'string' || !FORME_D_UN_UUID.test(code)) return null;
    return (await this.depot.parCodeDeRecommandation(code))?.client ?? null;
  }
}
