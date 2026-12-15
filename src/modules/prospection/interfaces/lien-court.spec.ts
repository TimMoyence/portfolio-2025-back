import {
  JARDINERIE,
  monterLaProspection,
  statutDe,
  sujetsEnvoyes,
} from '../../../../test/helpers/prospection/montage-de-la-prospection';
import { PREFIXE_API_PAR_DEFAUT } from '../../../config/prefixe-api';
import {
  ALPHABET_DU_CODE,
  LONGUEUR_DU_CODE,
  lireLeCode,
  tirerUnCode,
} from '../domain/code-court';

const MAQUETTE_JVE7 = `${JARDINERIE.urlPage}?c=jve7`;

describe('PRO-1 lien court', () => {
  const montage = monterLaProspection({ depart: 'publie' });

  const sources = () => montage.depot.evenements.map((e) => e.source);

  it('redirige le scan du QR vers la maquette enregistrée, sans cache', async () => {
    const reponse = await montage.passer('/p/jve7?s=qr').expect(302);

    expect(reponse.headers.location).toBe(MAQUETTE_JVE7);
    expect(reponse.headers['cache-control']).toBe('no-store');
    expect(sources()).toEqual(['qr']);
  });

  it('compare le code en minuscules', async () => {
    const reponse = await montage.passer('/p/JVE7').expect(302);

    expect(reponse.headers.location).toBe(MAQUETTE_JVE7);
  });

  it.each(['/p/jve7', '/p/jve7?s=foo'])(
    '%s compte un lien tapé',
    async (chemin) => {
      await montage.passer(chemin).expect(302);

      expect(sources()).toEqual(['lien']);
    },
  );

  it('ignore une destination passée en paramètre', async () => {
    const reponse = await montage
      .passer('/p/jve7?next=https://x.io')
      .expect(302);

    expect(reponse.headers.location).toBe(MAQUETTE_JVE7);
  });

  it.each(['/p/zzzz', '/p/jv0l', '/p/jve77'])(
    '%s répond 404 sans rien enregistrer ni envoyer',
    async (chemin) => {
      await montage.passer(chemin).expect(404);

      expect(montage.depot.evenements).toEqual([]);
      expect(sujetsEnvoyes()).toEqual([]);
    },
  );

  it('ne sert pas le lien court sous le préfixe de l API', async () => {
    expect(
      await statutDe(montage.passer(`/${PREFIXE_API_PAR_DEFAUT}/p/jve7`)),
    ).toBe(404);
  });

  it('refuse la 11e requête de la minute depuis la même IP', async () => {
    const ip = '198.51.100.11';
    for (let i = 0; i < 10; i += 1) {
      await montage.passer('/p/jve7', { ip }).expect(302);
    }

    expect(await statutDe(montage.passer('/p/jve7', { ip }))).toBe(429);
  });

  it('tire un code de 4 caractères de l alphabet, au hasard', () => {
    const tires = [0, 7, 30].map((rang) => tirerUnCode(() => rang));

    expect(tires).toEqual(['aaaa', 'hhhh', '9999']);
    expect(tirerUnCode()).toMatch(
      new RegExp(`^[${ALPHABET_DU_CODE}]{${LONGUEUR_DU_CODE}}$`),
    );
  });

  it.each([
    ['JVE7', 'jve7'],
    ['jv0l', null],
    ['jve', null],
  ])('lit le code %s comme %s', (brut, attendu) => {
    expect(lireLeCode(brut)).toBe(attendu);
  });
});
