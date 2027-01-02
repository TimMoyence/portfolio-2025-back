import type {
  CompteurDeVues,
  IAudienceRepository,
  VueDePage,
} from '../../../src/modules/audience/domain/ports';

export class AudienceEnMemoire implements IAudienceRepository {
  compteurs: CompteurDeVues[] = [];

  ajouterUneVue(vue: VueDePage): Promise<void> {
    const memes = ({ jour, page, origine }: VueDePage) =>
      jour === vue.jour && page === vue.page && origine === vue.origine;
    const nombre = this.compteurs.find(memes)?.nombre ?? 0;
    this.compteurs = [
      ...this.compteurs.filter((compteur) => !memes(compteur)),
      { ...vue, nombre: nombre + 1 },
    ];
    return Promise.resolve();
  }

  compteursDepuis(jour: string): Promise<readonly CompteurDeVues[]> {
    return Promise.resolve(
      this.compteurs.filter((compteur) => compteur.jour >= jour),
    );
  }
}

export const planDuSite = (...chemins: readonly string[]): string =>
  `<?xml version="1.0"?><urlset>${chemins
    .map((chemin) => `<url><loc>https://asilidesign.fr${chemin}</loc></url>`)
    .join('')}</urlset>`;
