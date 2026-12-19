import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { CorrectionAGarder, CorrectionsRepository } from '../domain/ports';
import { CorrectionDAtelierEntity } from './entities/CorrectionDAtelier.entity';

@Injectable()
export class CorrectionsRepositoryTypeORM implements CorrectionsRepository {
  constructor(
    @InjectRepository(CorrectionDAtelierEntity)
    private readonly repo: Repository<CorrectionDAtelierEntity>,
  ) {}

  async garder(correction: CorrectionAGarder): Promise<void> {
    await this.repo.insert(correction);
  }
}
