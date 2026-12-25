import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { HYPOTHESES } from '../../../../src/modules/ateliers/domain/progres/hypotheses';
import { RACINE } from '../../depot/racine';

export const CHEMIN_DES_HYPOTHESES_SERVIES = join(
  RACINE,
  'test/fixtures/ateliers/hypotheses-servies.json',
);

export const hypothesesServies = (): Record<string, Record<string, true>> =>
  Object.fromEntries(
    Object.entries(HYPOTHESES).map(([formation, questions]) => [
      formation,
      Object.fromEntries(questions.map((question) => [question, true])),
    ]),
  );

export const hypothesesLivrees = (): Record<string, Record<string, true>> =>
  JSON.parse(readFileSync(CHEMIN_DES_HYPOTHESES_SERVIES, 'utf8')) as Record<
    string,
    Record<string, true>
  >;
