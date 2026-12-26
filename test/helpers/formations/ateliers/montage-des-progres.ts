import { APP_GUARD } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import request from 'supertest';
import type { ProgresRepository } from '../../../../src/modules/ateliers/domain/ports';
import type {
  CompteDUnAtelier,
  CompteDUneQuestion,
} from '../../../../src/modules/ateliers/domain/progres/Progres';
import { authentificationTemoin } from '../../http/acces/authentification-temoin';
import {
  applicationDeLaSuite,
  bootstrapTestApp,
  derriereUnProxy,
  serveurHttpDe,
} from '../../http/nest-test-app';
import { briquesDesProgres, envoiDUnCas } from './briques-des-progres';

export const JETON_ADMIN = 'jeton-admin';
export const JETON_FORMATEUR = 'jeton-formateur';

export function progresEnMemoire() {
  const compter = jest.fn<
    ReturnType<ProgresRepository['compter']>,
    Parameters<ProgresRepository['compter']>
  >();
  const comptes: {
    questions: readonly CompteDUneQuestion[];
    ateliers: readonly CompteDUnAtelier[];
  } = { questions: [], ateliers: [] };
  beforeEach(() => {
    compter.mockReset().mockResolvedValue(undefined);
    comptes.questions = [];
    comptes.ateliers = [];
  });
  const depot: ProgresRepository = {
    compter,
    comptesParQuestion: () => Promise.resolve(comptes.questions),
    comptesParAtelier: () => Promise.resolve(comptes.ateliers),
  };
  return { compter, comptes, depot };
}

export function applicationDesProgres(depot: () => ProgresRepository) {
  const { controllers, providers } = briquesDesProgres(depot);
  const app = applicationDeLaSuite(async () =>
    bootstrapTestApp(
      await Test.createTestingModule({
        imports: [ThrottlerModule.forRoot([{ ttl: 60_000, limit: 1_000 }])],
        controllers,
        providers: [
          ...providers,
          { provide: APP_GUARD, useClass: ThrottlerGuard },
          ...authentificationTemoin({
            [JETON_ADMIN]: { id: JETON_ADMIN, roles: ['admin'] },
            [JETON_FORMATEUR]: { id: JETON_FORMATEUR, roles: ['teacher'] },
          }),
        ],
      }).compile(),
      derriereUnProxy,
    ),
  );

  const lire = (jeton: string | null = JETON_ADMIN) => {
    const demande = request(serveurHttpDe(app())).get('/api/ateliers/progres');
    return jeton === null
      ? demande
      : demande.set('Authorization', `Bearer ${jeton}`);
  };

  return { envoyer: envoiDUnCas(app), lire };
}
