import { aRappelerLe } from './a-rappeler';
import type { TypeDEvenement } from './evenements';

const MAINTENANT = new Date('2026-12-15T11:00:00+01:00');
const ENVOI = new Date('2026-12-01T10:00:00+01:00');

const le = (type: TypeDEvenement, instant: string) => ({
  type,
  le: new Date(instant),
});

describe('PRO-8 à rappeler le', () => {
  it.each([
    ['aucun événement', ENVOI, [], '2026-12-11'],
    [
      'un passage le 03/12',
      ENVOI,
      [le('passage', '2026-12-03T14:00:00+01:00')],
      '2026-12-05',
    ],
    [
      'un passage le 15/12',
      ENVOI,
      [le('passage', '2026-12-15T09:00:00+01:00')],
      '2026-12-17',
    ],
    [
      'un passage le 15/12 à 23:30Z, le 16 à Paris',
      ENVOI,
      [le('passage', '2026-12-15T23:30:00Z')],
      '2026-12-18',
    ],
    [
      'un passage d essai le 30/11',
      ENVOI,
      [le('passage', '2026-11-30T15:00:00+01:00')],
      '2026-12-11',
    ],
    [
      'une visite sans passage',
      ENVOI,
      [le('visite', '2026-12-03T14:00:00+01:00')],
      '2026-12-11',
    ],
    [
      'un CTA avant l envoi',
      ENVOI,
      [le('clic_cta', '2026-11-30T15:00:00+01:00')],
      '2026-12-11',
    ],
    [
      'un envoi le 15/06, il y a 6 mois tout juste',
      new Date('2026-06-15T10:00:00+02:00'),
      [],
      '2026-06-25',
    ],
  ])('%s → %s', (_cas, envoyeA, evenements, attendu) => {
    expect(aRappelerLe({ envoyeA, evenements, maintenant: MAINTENANT })).toBe(
      attendu,
    );
  });

  it.each([
    ['sans envoi', null, [le('passage', '2026-12-03T14:00:00+01:00')]],
    [
      'un clic après l envoi',
      ENVOI,
      [
        le('passage', '2026-12-03T14:00:00+01:00'),
        le('clic_cta', '2026-12-04T10:00:00+01:00'),
      ],
    ],
    [
      'un formulaire après l envoi',
      ENVOI,
      [le('formulaire', '2026-12-02T10:00:00+01:00')],
    ],
    [
      'un envoi le 14/06, plus vieux que 6 mois',
      new Date('2026-06-14T10:00:00+02:00'),
      [],
    ],
  ])('%s → null', (_cas, envoyeA, evenements) => {
    expect(
      aRappelerLe({ envoyeA, evenements, maintenant: MAINTENANT }),
    ).toBeNull();
  });
});
