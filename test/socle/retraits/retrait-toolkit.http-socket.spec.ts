import { MODULE_METADATA } from '@nestjs/common/constants';
import type { Type } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../../src/app.module';
import {
  applicationDeLaSuite,
  bootstrapTestApp,
  serveurHttpDe,
} from '../../helpers/http/nest-test-app';
import { documentPublie } from '../../helpers/http/schema-openapi';

jest.mock('../../../src/config/environnement/env.validation', () => ({
  validateEnv: (configuration: Record<string, unknown>) => configuration,
}));

const JETON = '550e8400-e29b-41d4-a716-446655440000';

const metadonnee = (cle: string, module: Type): Type[] =>
  (Reflect.getMetadata(cle, module) as Type[] | undefined) ?? [];

const controleursServis = (): Type[] =>
  metadonnee(MODULE_METADATA.IMPORTS, AppModule)
    .filter((module) => typeof module === 'function')
    .flatMap((module) => metadonnee(MODULE_METADATA.CONTROLLERS, module));

describe('RET-1 · le toolkit et les sondages des anciennes formations ne sont plus servis', () => {
  const app = applicationDeLaSuite(async () =>
    bootstrapTestApp(
      await Test.createTestingModule({ controllers: controleursServis() })
        .useMocker(() => ({}))
        .compile(),
    ),
  );

  it.each([
    ['post', '/api/lead-magnets/formations-toolkit'],
    ['get', `/api/lead-magnets/toolkit/${JETON}`],
    ['get', '/api/presentations/ia-solopreneurs/interactions'],
  ] as const)('%s %s ne trouve aucune route', async (methode, chemin) => {
    const reponse = await request(serveurHttpDe(app()))[methode](chemin);

    expect(reponse.body).toMatchObject({
      status: 404,
      detail: `Cannot ${methode.toUpperCase()} ${chemin}`,
    });
  });

  it('ne publie plus leurs chemins dans le contrat', () => {
    const chemins = Object.keys(documentPublie().paths);

    expect(chemins).toContainEqual(
      expect.stringMatching(/\/ateliers\/\{atelier\}\/corrections$/),
    );
    expect(
      chemins.filter((chemin) => /lead-magnets|presentations/.test(chemin)),
    ).toEqual([]);
  });
});
