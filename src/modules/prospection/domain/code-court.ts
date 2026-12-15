import { randomInt } from 'node:crypto';

export const ALPHABET_DU_CODE = 'abcdefghjkmnpqrstuvwxyz23456789';
export const LONGUEUR_DU_CODE = 4;

const FORME_DU_CODE = new RegExp(
  `^[${ALPHABET_DU_CODE}]{${LONGUEUR_DU_CODE}}$`,
);

export function tirerUnCode(
  hasard: (borne: number) => number = randomInt,
): string {
  return Array.from(
    { length: LONGUEUR_DU_CODE },
    () => ALPHABET_DU_CODE[hasard(ALPHABET_DU_CODE.length)],
  ).join('');
}

export function lireLeCode(brut: string): string | null {
  const code = brut.toLowerCase();
  return FORME_DU_CODE.test(code) ? code : null;
}
