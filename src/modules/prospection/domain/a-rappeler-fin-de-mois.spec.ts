import { aRappelerLe } from './a-rappeler';

describe('PRO-16 à rappeler le, en fin de mois', () => {
  it.each([
    ['2026-03-01T10:00:00+01:00', '2026-08-31T11:00:00+02:00', '2026-03-11'],
    ['2026-06-30T10:00:00+02:00', '2026-12-31T11:00:00+01:00', '2026-07-10'],
    ['2026-02-27T10:00:00+01:00', '2026-08-31T11:00:00+02:00', null],
  ])('envoi %s, maintenant %s → %s', (envoi, maintenant, attendu) => {
    expect(
      aRappelerLe({
        envoyeA: new Date(envoi),
        evenements: [],
        maintenant: new Date(maintenant),
      }),
    ).toBe(attendu);
  });
});
