import type { Type } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { installerVariables } from '../depot/environnement';
import {
  applicationDeLaSuite,
  bootstrapTestApp,
  serveurHttpDe,
} from '../http/nest-test-app';

export const DSN_ALLEMAND = 'https://cle-publique@o1.ingest.de.sentry.io/42';

interface Signalement {
  transaction: string;
  exception: {
    values: {
      type: string;
      stacktrace: {
        frames: { function: string; filename: string; lineno: number }[];
      };
    }[];
  };
}

interface EspionDeSentry {
  fetch: () => jest.SpyInstance;
  bruts: () => string[];
  lus: () => Signalement[];
}

export function espionnerSentry(dsn: string | undefined): EspionDeSentry {
  installerVariables({ SENTRY_DSN: dsn, API_PREFIX: 'api' });
  let espion: jest.SpyInstance;

  beforeEach(() => {
    espion = jest
      .spyOn(globalThis, 'fetch')
      .mockImplementation(() => Promise.resolve(new Response('{}')));
  });
  afterEach(() => espion.mockRestore());

  const bruts = (): string[] =>
    (espion.mock.calls as [string, { body: string }][]).map(
      ([, { body }]) => body,
    );

  return {
    fetch: () => espion,
    bruts,
    lus: () =>
      bruts().map((corps) => JSON.parse(corps.split('\n')[2]) as Signalement),
  };
}

export function visiteurDe(controleur: Type): () => ReturnType<typeof request> {
  const app = applicationDeLaSuite(async () =>
    bootstrapTestApp(
      await Test.createTestingModule({ controllers: [controleur] }).compile(),
    ),
  );
  return () => request(serveurHttpDe(app()));
}
