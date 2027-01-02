import { LienInvalideError } from '../errors/auth/LienInvalideError';

export const PARAMETRE_DU_JETON = 'token';
export const PARAMETRE_DE_RECOMMANDATION = 'recommandation';

export const FORME_D_UN_UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export function lienAvecJeton(base: string, jeton: string): string {
  if (!URL.canParse(base)) {
    const separateur = base.includes('?') ? '&' : '?';
    return `${base}${separateur}${PARAMETRE_DU_JETON}=${encodeURIComponent(jeton)}`;
  }
  const url = new URL(base);
  url.searchParams.set(PARAMETRE_DU_JETON, jeton);
  return url.toString();
}

export function jetonDeLien(valeur: unknown, forme: RegExp): string {
  if (typeof valeur !== 'string' || !forme.test(valeur)) {
    throw new LienInvalideError();
  }
  return valeur;
}
