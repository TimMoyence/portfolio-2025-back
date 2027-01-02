import { DomainValidationError } from '../../../../common/domain/errors/DomainValidationError';
import { adresseDuSite, nomLisible } from './AdresseDuSite';

describe('adresseDuSite', () => {
  it.each([
    ['example.com', 'https://example.com/'],
    ['  www.example.com  ', 'https://www.example.com/'],
    ['EXAMPLE.com', 'https://example.com/'],
    ['example.com:8080', 'https://example.com:8080/'],
    ['example.com?x', 'https://example.com/?x'],
    [
      'https://example.com/tarifs?ref=1#offre',
      'https://example.com/tarifs?ref=1',
    ],
    ['http://example.com', 'http://example.com/'],
  ])('lit %p comme l adresse %p', (saisie, attendue) => {
    expect(adresseDuSite(saisie).toString()).toBe(attendue);
  });

  it.each([
    [''],
    ['   '],
    ['localhost'],
    ['http://localhost:3000'],
    ['Example Studio'],
    ['exemple'],
    ['ftp://example.com'],
    ['https://user:pass@example.com'],
  ])('refuse %p, que le pipeline ne sait pas auditer', (saisie) => {
    expect(() => adresseDuSite(saisie)).toThrow(
      new DomainValidationError('Invalid audit website'),
    );
  });
});

describe('nomLisible', () => {
  it.each([
    [
      'HTTPS://www.Boulangerie-Exemple.fr/contact?x=1',
      'boulangerie-exemple.fr',
    ],
    ['café-exemple.fr', 'café-exemple.fr'],
    ['https://xn--caf-exemple-dbb.fr/contact', 'café-exemple.fr'],
    ['  exemple.fr:8080#prix ', 'exemple.fr'],
    ['exemple.fr\\contact', 'exemple.fr'],
    ['exemple%2Efr', 'exemple.fr'],
    ['exemple.fr.', 'exemple.fr'],
    ['www.wwwagon.fr', 'wwwagon.fr'],
    ['www.de', 'www.de'],
    ['www.fr.', 'www.fr'],
  ])('%p se lit %p', (saisie, nom) => {
    expect(nomLisible(adresseDuSite(saisie))).toBe(nom);
  });
});
