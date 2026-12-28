import {
  egalitesDe,
  valeurDuCalcul,
} from '../../../../../../../test/helpers/formations/cours/relecture-des-reponses';

describe('le lecteur des égalités écrites dans un cours', () => {
  it.each([
    ['(2 + 1)²', 9],
    ['(−2)²', 4],
    ['−2²', -4],
    ['−(3 + 2)', -5],
    ['5 − (−3)', 8],
    ['1 000 × (1 + 0,5)²', 2250],
    ['−170 ÷ (2 × (−4))', 21.25],
    ['−4 × 6,5² + 52 × 6,5 + 70', 239],
  ])('calcule %s', (calcul, attendu) => {
    expect(valeurDuCalcul(calcul)).toBeCloseTo(attendu, 9);
  });

  it.each([
    ['On a (2 + 1)² = 9.', [true]],
    ['On a (2 + 1)² = 3.', [false]],
    ['−400 ÷ (2 × (−2,3)) ≈ 86,96, soit 87 €.', [true]],
    ['−400 ÷ (2 × (−2,3)) ≈ 86,97, soit 87 €.', [false]],
    ['f(4) = 7 × 4 + 30', []],
    ['√(9 + 16) = 5', []],
    ['5 + 6x = 11', []],
    ['V′(6) = −6 : après, V descend.', []],
    ['e^(−0,25) ≈ 0,7788', []],
  ])('juge « %s »', (texte, verdicts) => {
    expect(egalitesDe(texte).map(({ juste }) => juste)).toEqual(verdicts);
  });
});
