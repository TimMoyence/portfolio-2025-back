import {
  applicationDesAteliers,
  CORRIGEE,
} from '../../helpers/formations/ateliers/montage-des-ateliers';

const EMOJI = String.fromCodePoint(0x1f600);

describe('ATL-3 · une réponse compte de 40 à 2 000 caractères', () => {
  const { invoke, envoyer, issueDe, corpsValide } = applicationDesAteliers();

  it.each([
    ['40 caractères', 'a'.repeat(40)],
    ['2 000 caractères', 'a'.repeat(2_000)],
    [
      '40 caractères entourés de 10 espaces',
      ' '.repeat(10) + 'a'.repeat(40) + ' '.repeat(10),
    ],
    ['40 emojis', EMOJI.repeat(40)],
  ])('corrige %s', async (_cas, reponse) => {
    expect(await issueDe(corpsValide({ reponse }))).toEqual(CORRIGEE);
  });

  it.each([
    ['39 caractères', 'a'.repeat(39)],
    ['2 001 caractères', 'a'.repeat(2_001)],
    ['39 emojis', EMOJI.repeat(39)],
    ['100 espaces', ' '.repeat(100)],
    ['une réponse absente', undefined],
    ['null', null],
    ['un nombre', 4_000],
  ])('refuse %s en 400, sans appel à l’IA', async (_cas, reponse) => {
    const { status } = await envoyer(corpsValide({ reponse }));

    expect(status).toBe(400);
    expect(invoke).not.toHaveBeenCalled();
  });
});
