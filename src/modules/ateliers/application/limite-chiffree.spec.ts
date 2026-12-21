import type { SupportedLocale } from '../../../common/domain/value-objects/LocaleCode';
import { buildJugement } from '../../../../test/factories/ateliers/jugements.factory';
import {
  avisRendu,
  monterLesAteliers,
} from '../../../../test/helpers/formations/ateliers/montage-des-ateliers';

const reponseAvec = (citation: string): string =>
  `Voici ce que je demande pour les trois devis. ${citation}. Termine par ta recommandation.`;

describe('CHI-1 · une limite sans chiffre ni date n’est pas réussie', () => {
  const { lIARend, corrigerLaReponse } = monterLesAteliers();

  const etatDe = async (
    atelier: string,
    critere: string,
    langue: SupportedLocale,
    citation: string,
  ): Promise<string | undefined> => {
    lIARend([buildJugement({ critere, citation })]);
    const avis = avisRendu(
      await corrigerLaReponse(reponseAvec(citation), { atelier, langue }),
    );
    return avis.criteres.find(({ id }) => id === critere)?.etat;
  };

  it.each([
    ['fr', 'Classe-les selon le prix et la livraison', 'a_verifier'],
    ['fr', '12 000 € au plus et livraison avant le 31 mars', 'reussi'],
    ['fr', 'livraison avant fin mars et prix le plus bas', 'reussi'],
    ['fr', 'livraison avant fin aout et prix le plus bas', 'reussi'],
    ['en', 'rank them by price and delivery', 'a_verifier'],
    ['en', '€12,000 at most, delivered before 31 March', 'reussi'],
    ['en', 'delivery by the end of May, lowest price', 'reussi'],
    ['en', 'compare price and delivery, quotes may differ', 'a_verifier'],
    ['fr', 'livraison d’ici deux semaines et prix le plus bas', 'a_verifier'],
    ['fr', 'Compare les 3 devis selon le prix et la livraison', 'reussi'],
    ['fr', 'selon le prix et la livraison', 'a_verifier'],
    ['fr', 'livraison avant fin août et prix le plus bas', 'reussi'],
    ['fr', 'livraison avant fin MARS et prix le plus bas', 'reussi'],
    ['en', 'delivery by the end of march, lowest price', 'a_verifier'],
    ['en', 'delivery by the end of MAY, lowest price', 'a_verifier'],
  ] as const)(
    'en %s, la limite « %s » de prompt-decideurs est %s',
    async (langue, citation, etat) => {
      expect(
        await etatDe('prompt-decideurs', 'criteres', langue, citation),
      ).toBe(etat);
    },
  );

  it('n’exige aucun chiffre d’un critère sans limite', async () => {
    expect(
      await etatDe(
        'audit-seo-diy',
        'mesure',
        'fr',
        'comparer les clics dans un mois',
      ),
    ).toBe('reussi');
  });
});
