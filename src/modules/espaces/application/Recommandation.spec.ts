import { EspacesEnMemoire } from '../../../../test/helpers/espaces/espaces-en-memoire';
import { servirLeCarnet } from './carnet-servi';
import { Recommandeurs } from './Recommandeurs.service';

describe('la recommandation d’un espace', () => {
  const ouvrir = async () => {
    const depot = new EspacesEnMemoire();
    const espace = await depot.creer(
      { client: 'Boulangerie', miseEnLigneLe: null },
      'empreinte',
    );
    return { depot, espace, recommandeurs: new Recommandeurs(depot) };
  };

  it('sert un lien dont le code retrouve le client', async () => {
    const { depot, espace, recommandeurs } = await ouvrir();

    const { lienDeRecommandation } = await servirLeCarnet(espace, depot);

    expect(lienDeRecommandation).toBe(
      `https://asilidesign.fr/fr/contact?recommandation=${espace.codeDeRecommandation}`,
    );
    await expect(
      recommandeurs.nomDe(espace.codeDeRecommandation),
    ).resolves.toBe('Boulangerie');
  });

  it('ne cherche pas une valeur qui n’a pas la forme d’un code', async () => {
    const { depot, espace, recommandeurs } = await ouvrir();
    const recherche = jest.spyOn(depot, 'parCodeDeRecommandation');

    for (const code of [
      undefined,
      42,
      '',
      'empreinte',
      ` ${espace.codeDeRecommandation}`,
      [espace.codeDeRecommandation],
    ]) {
      await expect(recommandeurs.nomDe(code)).resolves.toBeNull();
    }
    expect(recherche).not.toHaveBeenCalled();
  });
});
