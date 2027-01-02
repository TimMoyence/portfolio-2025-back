const HOTE_ALLEMAND = '.de.sentry.io';
const CHEMIN_DU_PROJET = /^\/\d+$/;

export interface AdresseSentry {
  enveloppes: string;
  cle: string;
}

export function lireAdresseSentry(dsn: string): AdresseSentry | undefined {
  const url = URL.parse(dsn);
  if (
    url?.protocol !== 'https:' ||
    !url.username ||
    !url.hostname.endsWith(HOTE_ALLEMAND) ||
    !CHEMIN_DU_PROJET.test(url.pathname)
  ) {
    return undefined;
  }
  return {
    enveloppes: `${url.origin}/api${url.pathname}/envelope/`,
    cle: url.username,
  };
}
