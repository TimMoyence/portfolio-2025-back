import { Inject, Injectable } from '@nestjs/common';
import { jourAParis } from '../../../../common/domain/dates/jour-a-paris';
import { InvalidInputError } from '../../../../common/domain/errors/InvalidInputError';
import { ResourceNotFoundError } from '../../../../common/domain/errors/ResourceNotFoundError';
import { PROGRES_REPOSITORY, type ProgresRepository } from '../../domain/ports';
import { questionsDe } from '../../domain/progres/hypotheses';
import {
  type CasRefait,
  FORMATIONS_GRATUITES,
} from '../../domain/progres/Progres';

@Injectable()
export class CompterUnCasRefaitUseCase {
  constructor(
    @Inject(PROGRES_REPOSITORY) private readonly progres: ProgresRepository,
  ) {}

  async execute(cas: CasRefait): Promise<void> {
    if (!FORMATIONS_GRATUITES.includes(cas.formation)) {
      throw new ResourceNotFoundError('Formation introuvable');
    }
    if (!questionsDe(cas.formation).includes(cas.question)) {
      throw new InvalidInputError('Question absente de cette formation');
    }
    await this.progres.compter(cas, jourAParis(new Date()));
  }
}
