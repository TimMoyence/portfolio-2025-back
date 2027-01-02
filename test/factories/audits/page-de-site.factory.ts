export interface PageDeSite {
  readonly titre?: string;
  readonly telephone?: string;
  readonly viewport?: string;
  readonly description?: string;
  readonly h1?: number;
  readonly corps?: string;
}

const balise = (valeur: string | undefined, rendu: (v: string) => string) =>
  valeur === undefined ? '' : rendu(valeur);

export function pageDeSite(ecarts: PageDeSite = {}): string {
  const { titre, telephone, viewport, description, h1, corps } = {
    titre: 'Boulangerie Exemple, pain au levain à Pau',
    telephone: 'tel:+33559000000',
    viewport: 'width=device-width, initial-scale=1',
    description: 'Pain au levain cuit sur place.',
    h1: 1,
    corps: '',
    ...ecarts,
  };
  const tete = [
    balise(titre, (v) => `<title>${v}</title>`),
    balise(viewport, (v) => `<meta name="viewport" content="${v}">`),
    balise(description, (v) => `<meta name="description" content="${v}">`),
  ].join('');
  const contenu = [
    '<h1>Le pain</h1>'.repeat(h1),
    balise(telephone, (v) => `<a href="${v}">Appeler</a>`),
    corps,
  ].join('');
  return `<!doctype html><html lang="fr"><head>${tete}</head><body>${contenu}</body></html>`;
}
