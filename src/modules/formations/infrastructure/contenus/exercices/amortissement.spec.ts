import { auCentime } from '../../../../../common/domain/nombres/arrondi';
import { annuiteConstante, tableauDAmortissement } from './amortissement';

const exact = (valeur: number): number => valeur;

describe('annuiteConstante', () => {
  it('retrouve l’annuité de l’annale Métropole 2017 : 120 000 € à 3 % sur 5 ans', () => {
    expect(Math.round(annuiteConstante(120000, 0.03, 5))).toBe(26203);
  });

  it('rend le capital et une année d’intérêts quand il n’y a qu’une annuité', () => {
    expect(annuiteConstante(1000, 0.1, 1)).toBeCloseTo(1100, 8);
  });
});

describe('tableauDAmortissement', () => {
  it('calcule les intérêts sur le capital encore dû, puis l’amortissement par différence', () => {
    expect(tableauDAmortissement(1000, 0.1, 450, 2, auCentime)).toEqual([
      { capital: 1000, interets: 100, amortissement: 350 },
      { capital: 650, interets: 65, amortissement: 385 },
    ]);
  });

  it('rembourse tout le capital avec l’annuité constante', () => {
    const lignes = tableauDAmortissement(
      18000,
      0.04,
      annuiteConstante(18000, 0.04, 4),
      4,
      exact,
    );
    const rembourse = lignes.reduce(
      (total, { amortissement }) => total + amortissement,
      0,
    );

    expect(lignes).toHaveLength(4);
    expect(rembourse).toBeCloseTo(18000, 6);
  });

  it('arrondit chaque montant au pas demandé', () => {
    expect(tableauDAmortissement(1234.56, 0.03, 500, 1, auCentime)).toEqual([
      { capital: 1234.56, interets: 37.04, amortissement: 462.96 },
    ]);
  });
});
