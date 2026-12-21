import type { SupportedLocale } from '../../../common/domain/value-objects/LocaleCode';
import { buildJugement } from '../../../../test/factories/ateliers/jugements.factory';
import {
  avisRendu,
  monterLesAteliers,
} from '../../../../test/helpers/formations/ateliers/montage-des-ateliers';

describe('CON-3 · un intitulé à guillemets repris par le conseil n’est pas à revoir', () => {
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
      'Corrige le panier. Fini quand les tests passent.',
      'Vous écrivez « Fini quand les tests passent » : votre « fini quand » porte sur le produit, pas sur un test.',
      'a_verifier',
    ],
    [
      'en',
      'Fix the cart. Done when the tests pass.',
      'You write “Done when the tests pass”: your “done when” is about the product, not about a test.',
      'a_verifier',
    ],
    [
      'fr',
      'Corrige le panier. Fini quand les tests passent.',
      'Vous écrivez « Fini quand les tests passent » : il manque la page rechargée.',
      'a_revoir',
    ],
  ] as const)(
    'en %s, sur « %s », le conseil « %s » est %s',
    async (langue, reponse, conseil, etat) => {
      expect(await etatDe(langue, reponse, conseil)).toBe(etat);
    },
  );
});
