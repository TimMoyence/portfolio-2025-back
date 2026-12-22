import {
  avisDuCritere,
  laSourceMontre,
  SOURCE_A_VERIFIER,
} from '../../../../../../test/helpers/formations/ateliers/citations';

const AU_LIEU_DE_80 = 'Le site affiche toujours 72 € au lieu de 80 €.';

describe('CIT-1 · la citation garde l’unité du nombre', () => {
  it.each([
    [AU_LIEU_DE_80, 'affiche toujours 72 €', 'affiche toujours 72 €'],
    [AU_LIEU_DE_80, 'affiche toujours 72', 'affiche toujours 72 €'],
    [
      'Le site affiche toujours 72€ au lieu de 80€.',
      'affiche toujours 72',
      'affiche toujours 72€',
    ],
    [
      'la réussite recule de 17 % en moyenne',
      'recule de 17 %',
      'recule de 17 %',
    ],
    [
      'livrée avant le 31 mars, au plus 12 000 €.',
      'au plus 12 000 €',
      'au plus 12 000 €',
    ],
    [
      '€12,000 at most, delivered before 31 March',
      '€12,000 at most',
      '€12,000 at most',
    ],
    [
      'la marge passe à -5 % sur le trimestre',
      '-5 % sur le trimestre',
      '-5 % sur le trimestre',
    ],
    [
      'garde la pièce à 20 °C toute la nuit',
      'garde la pièce à 20',
      'garde la pièce à 20 °C',
    ],
    [
      'affiche toujours 72,50 € au lieu de 80 €',
      'affiche toujours 72,50',
      'affiche toujours 72,50 €',
    ],
    [
      'livraison le 31 mars, merci',
      'livraison le 31 mars',
      'livraison le 31 mars',
    ],
  ])('dans « %s », « %s » montre « %s »', laSourceMontre);

  it.each([
    [AU_LIEU_DE_80, 'affiche toujours 72 au lieu de 80'],
    ['Budget de 12 000 € au plus', '12000 € au plus'],
    ['affiche toujours 72,50 €', 'affiche toujours 72'],
    ['affiche toujours 72 000 €', 'affiche toujours 72'],
    ['Devis A : 11 400 €, livraison le 15 mars', '400 €, livraison le 15 mars'],
  ])('dans « %s », « %s » reste à vérifier', (reponse, citation) => {
    expect(avisDuCritere(reponse, { citation })).toEqual([SOURCE_A_VERIFIER]);
  });
});
