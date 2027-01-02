import { domaineSansWww } from '../../../common/domain/liens/domaine-sans-www';
import { sansBords } from '../../../common/domain/texte/nettoyage/sans-bords';

const ORIGINE_DIRECTE = 'direct';
const NOM_DE_DOMAINE = /^(?=.*[a-z])[a-z0-9._-]{1,253}$/;

export function pageSansLangue(adresse: string): string {
  const [chemin] = adresse.split(/[?#]/, 1);
  return `/${sansBords(chemin.replace(/^\/(?:fr|en)(?=\/|$)/, ''), '/')}`;
}

function domaineDe(adresse: string): string | null {
  if (!URL.canParse(adresse)) return null;
  const url = new URL(adresse);
  const domaine = domaineSansWww(url);
  return /^https?:$/.test(url.protocol) && NOM_DE_DOMAINE.test(domaine)
    ? domaine
    : null;
}

export function origineDe(
  referent: string | undefined,
  adresseDuSite: string,
): string {
  const domaine = domaineDe(referent ?? '');
  return domaine === null || domaine === domaineDe(adresseDuSite)
    ? ORIGINE_DIRECTE
    : domaine;
}
