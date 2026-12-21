import { ESPACE_INSECABLE as INSECABLE } from '../../../common/domain/texte/nettoyage/sans-espaces-typographiques';
import { DEVIS } from '../../../../test/factories/ateliers/jugements.factory';
import { monterLesAteliers } from '../../../../test/helpers/formations/ateliers/montage-des-ateliers';

describe('CON-4 · une paire de guillemets dans une paire d’un autre type est essayée', () => {
  const { avisSurLeConseil } = monterLesAteliers();

  const avisDe = (conseil: string) =>
    avisSurLeConseil('criteres', conseil, DEVIS, {
      atelier: 'prompt-decideurs',
    });

  it.each([
    [
      '« Vous écrivez “selon le prix et la livraison” : il manque la limite. »',
      `«${INSECABLE}Vous écrivez “selon le prix et la livraison” : il manque la limite.${INSECABLE}»`,
    ],
    [
      '"Vous écrivez « selon le prix et la livraison » : il manque la limite."',
      '"Vous écrivez « selon le prix et la livraison » : il manque la limite."',
    ],
    [
      '“Vous écrivez « selon le prix et la livraison » : il manque la limite.”',
      '“Vous écrivez « selon le prix et la livraison » : il manque la limite.”',
    ],
    [
      'Vous écrivez « le prix » et « la livraison » : il manque la limite.',
      `Vous écrivez «${INSECABLE}le prix » et « la livraison${INSECABLE}»${INSECABLE}: il manque la limite.`,
    ],
  ])('le conseil %s est à revoir', async (conseil, servi) => {
    expect(await avisDe(` ${conseil} `)).toEqual(
      expect.objectContaining({ etat: 'a_revoir', conseil: servi }),
    );
  });
});
