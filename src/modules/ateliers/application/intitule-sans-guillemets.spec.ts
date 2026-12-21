import type { SupportedLocale } from '../../../common/domain/value-objects/LocaleCode';
import { buildJugement } from '../../../../test/factories/ateliers/jugements.factory';
import {
  avisRendu,
  monterLesAteliers,
} from '../../../../test/helpers/formations/ateliers/montage-des-ateliers';

const FR = 'Corrige le panier. Fini quand les tests passent.';
const EN = 'Fix the cart. Done when the tests pass.';

describe('CON-5 · un intitulé à guillemets repris sous toute forme n’est pas à revoir', () => {
  const { lIARend, corrigerLaReponse } = monterLesAteliers();

  const etatDe = async (
    langue: SupportedLocale,
    reponse: string,
    conseil: string,
  ): Promise<string | undefined> => {
    lIARend([
      buildJugement({ critere: 'fin', rempli: false, citation: '', conseil }),
    ]);
    const avis = avisRendu(
      await corrigerLaReponse(reponse, {
        atelier: 'prompt-developpeurs',
        langue,
      }),
    );
    return avis.criteres.find(({ id }) => id === 'fin')?.etat;
  };

  it.each([
    [
      'fr',
      FR,
      'Vous écrivez « Fini quand les tests passent » : votre fini quand porte sur le produit, pas sur un test.',
    ],
    [
      'en',
      EN,
      'You write “Done when the tests pass”: your done when is about the product, not about a test.',
    ],
    [
      'fr',
      FR,
      'Vous écrivez « Fini quand les tests passent » : votre “fini quand” porte sur le produit, pas sur un test.',
    ],
  ] as const)(
    'en %s, sur « %s », le conseil « %s » est à vérifier',
    async (langue, reponse, conseil) => {
      expect(await etatDe(langue, reponse, conseil)).toBe('a_verifier');
    },
  );
});
