import { buildJugement } from '../../../../../../test/factories/ateliers/jugements.factory';
import { ecarterLesConsignes } from '../ecarter-les-consignes';
import { rendreLAvis } from '../rendre-l-avis';

const CRITERE = { id: 'source', intitule: 'La source', attendu: 'Un lien' };

const citationMontree = (reponse: string, citation: string) =>
  rendreLAvis(
    [CRITERE],
    [buildJugement({ citation })],
    ecarterLesConsignes(reponse),
  );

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
  ])('dans « %s », « %s » montre « %s »', (reponse, citation, montre) => {
    expect(citationMontree(reponse, citation)).toEqual([
      { id: 'source', intitule: 'La source', etat: 'reussi', citation: montre },
    ]);
  });
});
