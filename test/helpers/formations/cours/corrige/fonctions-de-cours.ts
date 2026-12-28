import { somme } from '../../../../../src/common/domain/nombres/statistiques';

export interface Droite {
  readonly pente: number;
  readonly ordonnee: number;
}

export type Trinome = readonly [a: number, b: number, c: number];

export const valeurEn = ([a, b, c]: Trinome, x: number): number =>
  a * x ** 2 + b * x + c;

export const sommetDe = ([a, b]: Trinome): number => -b / (2 * a);

export const retirer = (de: Trinome, retire: Trinome): Trinome => [
  de[0] - retire[0],
  de[1] - retire[1],
  de[2] - retire[2],
];

export const droiteParDeuxPoints = (
  [x1, y1]: readonly [number, number],
  [x2, y2]: readonly [number, number],
): Trinome => {
  const pente = (y2 - y1) / (x2 - x1);
  return [0, pente, y1 - pente * x1];
};

export function droiteDesMoindresCarres(
  abscisses: readonly number[],
  ordonnees: readonly number[],
): Droite {
  const n = abscisses.length;
  const sx = somme(abscisses);
  const sy = somme(ordonnees);
  const sxy = somme(abscisses.map((x, i) => x * ordonnees[i]));
  const sxx = somme(abscisses.map((x) => x * x));
  const pente = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  return { pente, ordonnee: (sy - pente * sx) / n };
}

export function correlation(
  x: readonly number[],
  y: readonly number[],
): number {
  const { pente } = droiteDesMoindresCarres(x, y);
  const { pente: inverse } = droiteDesMoindresCarres(y, x);
  return Math.sign(pente) * Math.sqrt(pente * inverse);
}
