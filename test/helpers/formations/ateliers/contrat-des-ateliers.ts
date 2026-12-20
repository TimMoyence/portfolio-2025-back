import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Atelier } from '../../../../src/modules/ateliers/domain/Atelier';
import { ATELIERS } from '../../../../src/modules/ateliers/domain/contenus';
import { RACINE } from '../../depot/racine';

export const CHEMIN_DU_CONTRAT_DES_ATELIERS = join(
  RACINE,
  'test/fixtures/ateliers/ateliers-servis.json',
);

const servi = ({ consigne, matiere, criteres, corrige }: Atelier) => ({
  consigne,
  matiere,
  criteres: criteres.map(({ id, intitule }) => ({ id, intitule })),
  corrige,
});

export const contratDesAteliers = (): unknown =>
  Object.fromEntries(
    [...ATELIERS].map(([id, { fr, en }]) => [
      id,
      { fr: servi(fr), en: servi(en) },
    ]),
  );

export const contratLivre = (): unknown =>
  JSON.parse(readFileSync(CHEMIN_DU_CONTRAT_DES_ATELIERS, 'utf8')) as unknown;
