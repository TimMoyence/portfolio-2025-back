import { buildJugement } from '../../../../test/factories/ateliers/jugements.factory';
import {
  avisRendu,
  monterLesAteliers,
} from '../../../../test/helpers/formations/ateliers/montage-des-ateliers';
import type { AvisSurUnCritere } from '../domain/Correction';

const DEVIS = 'Compare les trois devis selon le prix et la livraison.';

describe('CON-4 · une paire de guillemets dans une paire d’un autre type est essayée', () => {
  const { lIARend, corrigerLaReponse } = monterLesAteliers();

  const avisDe = async (
    conseil: string,
  ): Promise<AvisSurUnCritere | undefined> => {
    lIARend([
      buildJugement({
        critere: 'criteres',
        rempli: false,
        citation: '',
        conseil,
      }),
    ]);
    const avis = avisRendu(
      await corrigerLaReponse(DEVIS, { atelier: 'prompt-decideurs' }),
    );
    return avis.criteres.find(({ id }) => id === 'criteres');
  };

  it.each([
    '« Vous écrivez “selon le prix et la livraison” : il manque la limite. »',
    '"Vous écrivez « selon le prix et la livraison » : il manque la limite."',
    '“Vous écrivez « selon le prix et la livraison » : il manque la limite.”',
    'Vous écrivez « le prix » et « la livraison » : il manque la limite.',
  ])('le conseil %s est à revoir', async (conseil) => {
    expect(await avisDe(` ${conseil} `)).toEqual(
      expect.objectContaining({ etat: 'a_revoir', conseil }),
    );
  });
});
