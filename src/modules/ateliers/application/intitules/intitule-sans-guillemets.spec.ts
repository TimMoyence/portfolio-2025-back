import { A_VERIFIER } from '../../../../../test/helpers/formations/ateliers/citations';
import { monterLesAteliers } from '../../../../../test/helpers/formations/ateliers/montage-des-ateliers';

const FR = 'Corrige le panier. Fini quand les tests passent.';
const EN = 'Fix the cart. Done when the tests pass.';

describe('CON-5 · un intitulé à guillemets repris sous toute forme n’est pas à revoir', () => {
  const { avisSurLeConseil } = monterLesAteliers();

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
      expect(
        await avisSurLeConseil('fin', conseil, reponse, {
          atelier: 'prompt-developpeurs',
          langue,
        }),
      ).toEqual(A_VERIFIER);
    },
  );
});
