import { LOCALES_SUPPORTEES } from '../../../../../common/domain/value-objects/LocaleCode';
import { sortieDuCodeServi as sortieDu } from '../../../../../../test/helpers/formations/ateliers/code-servi';

describe('le code servi des ateliers neufs montre bien le bug décrit', () => {
  it.each(LOCALES_SUPPORTEES)(
    '50 € paie 4,90 € de livraison, 50,01 € et 80 € rien, 49,99 € paie 4,90 €, en %s',
    (langue) => {
      expect(
        sortieDu(
          'prouver-son-code-avec-une-ia-refaire',
          langue,
          'console.log(JSON.stringify([50, 50.01, 49.99, 80].map(fraisDeLivraison)));',
        ),
      ).toEqual([4.9, 0, 4.9, 0]);
    },
  );

  it.each(LOCALES_SUPPORTEES)(
    'refuse lea+news@exemple.fr et inscrit lea@exemple.fr en minuscules, en %s',
    (langue) => {
      expect(
        sortieDu(
          'prompt-developpeurs-refaire',
          langue,
          "console.log(JSON.stringify([inscrire('lea+news@exemple.fr', []), inscrire('Lea@Exemple.fr', [])]));",
        ),
      ).toEqual([[], ['lea@exemple.fr']]);
    },
  );

  it.each(LOCALES_SUPPORTEES)(
    '40 articles à 10 par page donnent 4 pages, 45 aussi au lieu de 5, en %s',
    (langue) => {
      expect(
        sortieDu(
          'ia-contredit-ia-developpeurs',
          langue,
          'console.log(JSON.stringify([nombreDePages(40, 10), nombreDePages(45, 10)]));',
        ),
      ).toEqual([4, 4]);
    },
  );

  it.each(LOCALES_SUPPORTEES)(
    '10 € hors taxes donnent 12 €, 9,99 € aussi au lieu de 11,99 €, en %s',
    (langue) => {
      expect(
        sortieDu(
          'ia-contredit-ia-developpeurs-refaire',
          langue,
          'console.log(JSON.stringify([prixTTC(10), prixTTC(9.99)]));',
        ),
      ).toEqual([12, 12]);
    },
  );
});
