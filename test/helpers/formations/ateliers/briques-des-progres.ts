import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { CompterUnCasRefaitUseCase } from '../../../../src/modules/ateliers/application/progres/CompterUnCasRefait.useCase';
import { LireLesProgresUseCase } from '../../../../src/modules/ateliers/application/progres/LireLesProgres.useCase';
import {
  PROGRES_REPOSITORY,
  type ProgresRepository,
} from '../../../../src/modules/ateliers/domain/ports';
import { ProgresController } from '../../../../src/modules/ateliers/interfaces/Progres.controller';
import { serveurHttpDe } from '../../http/nest-test-app';

export const CAS_REFAIT = { question: 'expert', avant: false, apres: true };

export const briquesDesProgres = (depot: () => ProgresRepository) => ({
  controllers: [ProgresController],
  providers: [
    CompterUnCasRefaitUseCase,
    LireLesProgresUseCase,
    { provide: PROGRES_REPOSITORY, useFactory: depot },
  ],
});

export const envoiDUnCas =
  (app: () => INestApplication) =>
  (formation: string, corps: object = CAS_REFAIT, ip = '198.51.100.7') =>
    request(serveurHttpDe(app()))
      .post(`/api/ateliers/${formation}/progres`)
      .set('X-Forwarded-For', ip)
      .send(corps);
