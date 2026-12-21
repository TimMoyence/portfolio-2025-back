import { estObjet } from '../../../../../common/domain/objets/est-objet';
import { typographierLaProse } from '../../../../../common/domain/texte/formats/typographie-de-la-prose';
import { estUneFormule } from './Formule';

function finDeLaFormule(texte: string): number {
  let profondeur = 0;
  let entreGuillemets = false;
  for (
    let rang = texte.length - texte.trimStart().length;
    rang < texte.length;
    rang += 1
  ) {
    const signe = texte[rang];
    if (signe === '"') {
      entreGuillemets = !entreGuillemets;
    } else if (!entreGuillemets && signe === '(') {
      profondeur += 1;
    } else if (!entreGuillemets && signe === ')') {
      profondeur -= 1;
    } else if (!entreGuillemets && profondeur <= 0 && /\s/u.test(signe)) {
      return rang;
    }
  }
  return texte.length;
}

export function typographier(
  texte: string,
  citations: readonly string[] = [],
): string {
  if (!estUneFormule(texte)) {
    return typographierLaProse(texte, citations);
  }
  const fin = finDeLaFormule(texte);
  return `${texte.slice(0, fin)}${typographierLaProse(texte.slice(fin), citations)}`;
}

export function typographierEnProfondeur<T>(
  valeur: T,
  citations: readonly string[] = [],
): T {
  if (typeof valeur === 'string') {
    return typographier(valeur, citations) as T;
  }
  if (Array.isArray(valeur)) {
    return valeur.map((element: unknown) =>
      typographierEnProfondeur(element, citations),
    ) as T;
  }
  if (estObjet(valeur)) {
    return Object.fromEntries(
      Object.entries(valeur).map(([cle, contenu]) => [
        cle,
        typographierEnProfondeur(contenu, citations),
      ]),
    ) as T;
  }
  return valeur;
}
