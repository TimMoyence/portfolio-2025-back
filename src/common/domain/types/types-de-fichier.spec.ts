import { NOM_SERVI } from './types-de-fichier';

const servi = new RegExp(`^${NOM_SERVI}$`);

describe('NOM_SERVI', () => {
  it.each(['xlsx', 'csv', 'pdf', 'txt'] as const)(
    'reconnaît un nom %s suffixé de huit caractères d’empreinte',
    (extension) => {
      expect(servi.test(`B1-03_ventes.0c1d2e3f.${extension}`)).toBe(true);
    },
  );

  it.each([
    'B1-03_ventes.0c1d2e3.xlsx',
    'B1-03_ventes.0C1D2E3F.xlsx',
    'B1-03_ventes.0c1d2e3f.xlsm',
    'B1 03.0c1d2e3f.xlsx',
  ])('refuse %s', (nom) => {
    expect(servi.test(nom)).toBe(false);
  });
});
