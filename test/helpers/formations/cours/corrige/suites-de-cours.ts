export type Suite = (rang: number) => number;

export const arithmetique =
  (depart: number, raison: number, premierRang: number): Suite =>
  (rang) =>
    depart + (rang - premierRang) * raison;

export const geometrique =
  (depart: number, raison: number, premierRang: number): Suite =>
  (rang) =>
    depart * raison ** (rang - premierRang);

export const sommeDesTermes = (
  suite: Suite,
  premier: number,
  dernier: number,
): number => {
  let total = 0;
  for (let rang = premier; rang <= dernier; rang += 1) {
    total += suite(rang);
  }
  return total;
};

export const premierRangOu = (
  suite: Suite,
  convient: (valeur: number) => boolean,
  premierRang: number,
): number => {
  for (let rang = premierRang; rang < premierRang + 1000; rang += 1) {
    if (convient(suite(rang))) {
      return rang;
    }
  }
  throw new RangeError('aucun rang ne convient en mille essais');
};

export const enFrancais = (valeur: number, decimales: number): string =>
  valeur
    .toFixed(decimales)
    .replace('.', ',')
    .replace(/^(\d{1,3})(\d{3})(?!\d)/u, '$1 $2');

export const euros = (valeur: number): string => enFrancais(valeur, 2);

export const entiers = (valeur: number): string => enFrancais(valeur, 0);
