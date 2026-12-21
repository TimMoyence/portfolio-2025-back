import { buildJugement } from '../../../../../../test/factories/ateliers/jugements.factory';
import { ecarterLesConsignes } from '../ecarter-les-consignes';
import { rendreLAvis } from '../rendre-l-avis';

const CRITERE = { id: 'source', intitule: 'La source', attendu: 'Un lien' };
const ESPACE_SANS_CHASSE = String.fromCodePoint(0x20_0b);

describe('CIT-3 · un signe invisible ne détache pas le signe de son mot', () => {
  it.each([
    [
      `la marge mot${ESPACE_SANS_CHASSE}-5 % ce mois`,
      '5 % ce mois',
      '5 % ce mois',
    ],
    [
      `la marge passe à ${ESPACE_SANS_CHASSE}-5 % ce mois`,
      '5 % ce mois',
      '-5 % ce mois',
    ],
  ])('dans « %s », « %s » montre « %s »', (reponse, citation, montre) => {
    expect(
      rendreLAvis(
        [CRITERE],
        [buildJugement({ citation })],
        ecarterLesConsignes(reponse),
      ),
    ).toEqual([
      { id: 'source', intitule: 'La source', etat: 'reussi', citation: montre },
    ]);
  });
});
