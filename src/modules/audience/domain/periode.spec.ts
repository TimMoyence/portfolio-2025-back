import { InvalidInputError } from '../../../common/domain/errors/InvalidInputError';
import { joursDeLaPeriode, periodeDemandee } from './periode';

describe('periodeDemandee', () => {
  it.each(['7', '30', '90'])('accepte %s', (brute) => {
    expect(periodeDemandee(brute)).toBe(Number(brute));
  });

  it.each(['14', '', '7.0', ' 7', ['7'], undefined])('refuse %s', (brute) => {
    expect(() => periodeDemandee(brute)).toThrow(
      new InvalidInputError('La période vaut 7, 30 ou 90 jours.'),
    );
  });
});

describe('joursDeLaPeriode', () => {
  it('va du plus ancien au dernier jour, compris, en passant l’année', () => {
    expect(joursDeLaPeriode('2027-01-03', 7)).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ]);
  });
});
