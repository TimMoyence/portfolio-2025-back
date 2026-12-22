import { REPONSE } from '../../../../test/factories/ateliers/jugements.factory';
import {
  A_VERIFIER,
  CODE_PROUVE,
  commeLeCorrige,
  CORRIGE_DU_CODE_PROUVE as CORRIGE,
  reussiSur,
} from '../../../../test/helpers/formations/ateliers/citations';
import { monterLesAteliers } from '../../../../test/helpers/formations/ateliers/montage-des-ateliers';

describe('PRV-1 · une citation en morceaux est retrouvée', () => {
  const { avisSurLaCitation } = monterLesAteliers();

  const avisDe = (reponse: string, citation: string) =>
    avisSurLaCitation('exemple', citation, reponse, { atelier: CODE_PROUVE });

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
      reussiSur(commeLeCorrige(montre)),
    );
  });

  it('retrouve des points de suspension écrits par le lecteur', async () => {
    expect(
      await avisDe(
        'Attends... puis relis tout le texte avant de me répondre.',
        'Attends... puis relis tout le texte',
      ),
    ).toEqual(reussiSur('Attends... puis relis tout le texte'));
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
      expect(await avisDe(reponse, citation)).toEqual(A_VERIFIER);
    },
  );

  it('laisse à vérifier une citation trouée de la réponse de l’atelier par défaut', async () => {
    expect(
      await avisSurLaCitation(
        'source',
        'Une source … en cas de doute',
        REPONSE,
      ),
    ).toEqual(A_VERIFIER);
  });
});
