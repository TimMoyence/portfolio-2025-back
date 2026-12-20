import { PARAMETRE_DU_JETON } from '../../../domain/liens/lien-avec-jeton';

export const CENSURE = '[REDACTED]';

function decode(composant: string): string {
  try {
    return decodeURIComponent(composant);
  } catch {
    return composant;
  }
}

function porteLeJeton(nom: string): boolean {
  return nom === PARAMETRE_DU_JETON || nom.startsWith(`${PARAMETRE_DU_JETON}[`);
}

function requeteSansJeton(requete: string): string {
  return requete
    .split('&')
    .map((paire) => {
      const [nom] = paire.split('=', 1);
      return porteLeJeton(decode(nom)) ? `${nom}=${CENSURE}` : paire;
    })
    .join('&');
}

export function urlJournalisable(url: string): string {
  const debutDeLaRequete = url.indexOf('?');
  if (debutDeLaRequete < 0) {
    return url;
  }
  const chemin = url.slice(0, debutDeLaRequete);
  return `${chemin}?${requeteSansJeton(url.slice(debutDeLaRequete + 1))}`;
}
