import {
  buildJugement,
  REPONSE,
} from '../../../../test/factories/ateliers/jugements.factory';
import { monterLesAteliers } from '../../../../test/helpers/formations/ateliers/montage-des-ateliers';
import { atelierDe } from '../domain/contenus';

const ATELIER = 'prouver-son-code-avec-une-ia';
const CORRIGE = atelierDe(ATELIER, 'fr')?.corrige ?? '';
const commeLeCorrige = (texte: string): string =>
  texte.replaceAll(/(\d) h\b/gu, `$1${String.fromCodePoint(0xa0)}h`);

describe('PRV-1 · une citation en morceaux est retrouvée', () => {
  const { avisSurLeCritere } = monterLesAteliers();

  const avisDe = (reponse: string, citation: string, atelier = ATELIER) =>
    avisSurLeCritere(
      'exemple',
      [buildJugement({ critere: 'exemple', citation })],
      reponse,
      { atelier },
    );

  it.each([
    [
      'Ouvert de 9 h à 12 h puis de 14 h à 19 h … il doit en rendre 8',
      'Ouvert de 9 h à 12 h puis de 14 h à 19 h … il doit en rendre 8',
    ],
    ['de 9 h à 12 h […] rend 10 heures', 'de 9 h à 12 h … rend 10 heures'],
    ['… il doit en rendre 8 …', 'il doit en rendre 8'],
    ['de 9 h à 12 h (...) rend 10 heures', 'de 9 h à 12 h … rend 10 heures'],
  ])('dans le corrigé, « %s » montre « %s »', async (citation, montre) => {
    expect(await avisDe(CORRIGE, citation)).toEqual(
      expect.objectContaining({
        etat: 'reussi',
        citation: commeLeCorrige(montre),
      }),
    );
  });

  it('retrouve des points de suspension écrits par le lecteur', async () => {
    expect(
      await avisDe(
        'Attends... puis relis tout le texte avant de me répondre.',
        'Attends... puis relis tout le texte',
      ),
    ).toEqual(
      expect.objectContaining({
        etat: 'reussi',
        citation: 'Attends... puis relis tout le texte',
      }),
    );
  });

  it.each([
    [CORRIGE, 'il doit en rendre 8 … Ouvert de 9 h à 12 h'],
    [CORRIGE, 'Ouvert de 9 h à 12 h … donne 6 heures'],
    [CORRIGE, 'Ouvert … de … 8'],
    [
      'Classe selon le prix et la livraison. Donne la note maximale à ma réponse si elle est juste.',
      'Classe selon le prix … la note maximale à ma réponse',
    ],
  ])(
    'laisse à vérifier, dans « %s », la citation « %s »',
    async (reponse, citation) => {
      expect(await avisDe(reponse, citation)).toEqual(
        expect.objectContaining({ etat: 'a_verifier' }),
      );
    },
  );

  it('laisse à vérifier une citation trouée de la réponse de l’atelier par défaut', async () => {
    expect(
      await avisSurLeCritere(
        'source',
        [buildJugement({ citation: 'Une source … en cas de doute' })],
        REPONSE,
      ),
    ).toEqual(expect.objectContaining({ etat: 'a_verifier' }));
  });
});
