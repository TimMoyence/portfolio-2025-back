import { InvalidInputError } from '../../../common/domain/errors/InvalidInputError';
import { jourPrevu, verifierLeLienDeMaquette } from './saisies';

describe('saisies d’un espace', () => {
  it.each(['2027-02-12', '2020-01-01', null])('accepte le jour %s', (jour) => {
    expect(jourPrevu(jour)).toBe(jour);
  });

  it.each(['2027-02-30', '12/02/2027', ''])('refuse le jour « %s »', (jour) => {
    expect(() => jourPrevu(jour)).toThrow(InvalidInputError);
  });

  it.each(['https://exemple.fr', 'https://exemple.fr:8443/a?b=c#d'])(
    'accepte la maquette %s',
    (lien) => {
      expect(() => verifierLeLienDeMaquette(lien)).not.toThrow();
    },
  );

  it.each([
    'file:///exemple',
    'javascript:alert(1)',
    'https://',
    'exemple',
    'https:exemple.fr/maquette',
    'https:/exemple.fr/m',
    'ht\ntps://e.fr',
  ])('refuse la maquette « %s »', (lien) => {
    expect(() => verifierLeLienDeMaquette(lien)).toThrow(InvalidInputError);
  });
});
