import { debutDuJourAParis, decalerLeJour } from './jour-a-paris';

describe('debutDuJourAParis', () => {
  it.each([
    ['2027-01-02', '2027-01-01T23:00:00.000Z'],
    ['2026-07-14', '2026-07-13T22:00:00.000Z'],
    ['2026-03-29', '2026-03-28T23:00:00.000Z'],
    ['2026-03-30', '2026-03-29T22:00:00.000Z'],
    ['2026-10-25', '2026-10-24T22:00:00.000Z'],
    ['2026-10-26', '2026-10-25T23:00:00.000Z'],
  ])('le %s commence à %s', (jour, instant) => {
    expect(debutDuJourAParis(jour).toISOString()).toBe(instant);
  });
});

describe('PRO-15 decalerLeJour', () => {
  it.each([
    ['2026-08-31', { mois: -6 }, '2026-02-28'],
    ['2028-08-31', { mois: -6 }, '2028-02-29'],
    ['2026-12-31', { mois: -6 }, '2026-06-30'],
    ['2026-12-15', { mois: -6 }, '2026-06-15'],
    ['2026-01-31', { mois: 1 }, '2026-02-28'],
    ['2026-12-30', { jours: 2 }, '2027-01-01'],
    ['2026-03-31', { mois: -1, jours: 1 }, '2026-03-01'],
  ])('%s décalé de %j → %s', (jour, decalage, attendu) => {
    expect(decalerLeJour(jour, decalage)).toBe(attendu);
  });
});
