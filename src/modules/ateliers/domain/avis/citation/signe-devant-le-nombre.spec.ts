import { laSourceMontre } from '../../../../../../test/helpers/formations/ateliers/citations';

describe('CIT-2 · le signe devant le nombre n’est gardé que collé au nombre', () => {
  it.each([
    [
      'la marge passe à -5 % sur le trimestre',
      '5 % sur le trimestre',
      '-5 % sur le trimestre',
    ],
    [
      'Prix 80 € 72 € après la remise',
      '72 € après la remise',
      '72 € après la remise',
    ],
    [
      'Points :\n- 5 clients ont signé',
      '5 clients ont signé',
      '5 clients ont signé',
    ],
    [
      'Les pages 10-12 suffisent largement',
      '12 suffisent largement',
      '12 suffisent largement',
    ],
    [
      'Bilan 2024-2025 marque un tournant',
      '2025 marque un tournant',
      '2025 marque un tournant',
    ],
    [
      'la marge (-5 %) baisse encore',
      '5 %) baisse encore',
      '-5 %) baisse encore',
    ],
  ])('dans « %s », « %s » montre « %s »', laSourceMontre);
});
