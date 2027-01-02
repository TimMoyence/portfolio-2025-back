import {
  PARAMETRE_DE_RECOMMANDATION,
  PARAMETRE_DU_JETON,
} from '../../../domain/liens/lien-avec-jeton';

const PARAMETRES_CENSURES = [PARAMETRE_DU_JETON, PARAMETRE_DE_RECOMMANDATION];

export const CENSURE = '[REDACTED]';

function decode(composant: string): string {
  try {
    return decodeURIComponent(composant);
  } catch {
    return composant;
  }
}

function estCensure(nom: string): boolean {
  return PARAMETRES_CENSURES.some(
    (censure) => nom === censure || nom.startsWith(`${censure}[`),
  );
}

function requeteCensuree(requete: string): string {
  return requete
    .split('&')
    .map((paire) => {
      const [nom] = paire.split('=', 1);
      return estCensure(decode(nom)) ? `${nom}=${CENSURE}` : paire;
    })
    .join('&');
}

export function urlJournalisable(url: string): string {
  const debutDeLaRequete = url.indexOf('?');
  if (debutDeLaRequete < 0) {
    return url;
  }
  const chemin = url.slice(0, debutDeLaRequete);
  return `${chemin}?${requeteCensuree(url.slice(debutDeLaRequete + 1))}`;
}
