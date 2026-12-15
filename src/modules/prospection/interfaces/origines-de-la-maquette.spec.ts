import { parse } from 'dotenv';
import { readFileSync } from 'fs';
import { join } from 'path';
import { RACINE } from '../../../../test/helpers/depot/racine';
import { monterLaProspection } from '../../../../test/helpers/prospection/montage-de-la-prospection';
import { envListe } from '../../../config/environnement/env-readers.util';

const ORIGINES_LIVREES = envListe(
  'CORS_ORIGIN',
  parse(readFileSync(join(RACINE, 'deploy/backend.env.example'))),
);

describe('PRO-5 origines de la maquette', () => {
  const montage = monterLaProspection({ origines: ORIGINES_LIVREES });

  const preVol = (origine: string) =>
    montage
      .requete()
      .options('/p/jve7/v')
      .set('Origin', origine)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type');

  it.each(['https://timmoyence.github.io', 'https://asilidesign.fr'])(
    'le pré-vol depuis %s est admis',
    async (origine) => {
      const reponse = await preVol(origine);

      expect(reponse.headers['access-control-allow-origin']).toBe(origine);
    },
  );

  it('une autre origine ne reçoit pas l en-tête', async () => {
    const reponse = await preVol('https://evil.example');

    expect(reponse.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('la liste livrée ne joue jamais le joker', () => {
    expect(ORIGINES_LIVREES).not.toContain('*');
  });
});
