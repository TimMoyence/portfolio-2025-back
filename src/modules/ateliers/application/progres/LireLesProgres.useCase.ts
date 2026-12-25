import { Inject, Injectable } from '@nestjs/common';
import { PROGRES_REPOSITORY, type ProgresRepository } from '../../domain/ports';
import {
  type ProgresDUneFormation,
  progresDesFormations,
} from '../../domain/progres/Progres';

@Injectable()
export class LireLesProgresUseCase {
  constructor(
    @Inject(PROGRES_REPOSITORY) private readonly progres: ProgresRepository,
  ) {}

  async execute(): Promise<readonly ProgresDUneFormation[]> {
    const [questions, ateliers] = await Promise.all([
      this.progres.comptesParQuestion(),
      this.progres.comptesParAtelier(),
    ]);
    return progresDesFormations(questions, ateliers);
  }
}
