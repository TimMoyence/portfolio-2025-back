import {
  clotureAutomatique,
  effacableSiCloseAvant,
  effacementPrevu,
  expirationDeLEnvoi,
  prochainEssaiDEnvoi,
} from './delais';

const MIDI = new Date('2026-12-27T12:00:00.000Z');

describe('délais de la vie d une séance', () => {
  it.each([
    [
      'clôt douze heures après l ouverture',
      clotureAutomatique,
      '2026-12-28T00:00:00.000Z',
    ],
    [
      'rend l envoi au passage suivant après dix minutes',
      expirationDeLEnvoi,
      '2026-12-27T12:10:00.000Z',
    ],
    [
      'retente une heure plus tard',
      prochainEssaiDEnvoi,
      '2026-12-27T13:00:00.000Z',
    ],
    [
      'efface ce qui est clos depuis quinze minutes',
      effacableSiCloseAvant,
      '2026-12-27T11:45:00.000Z',
    ],
  ])('%s', (_regle, delai, attendu) => {
    expect(delai(MIDI).toISOString()).toBe(attendu);
  });

  it('annonce l effacement d une synthèse remise, et de rien d autre', () => {
    expect([
      effacementPrevu({ fermeeLe: MIDI, syntheseParMail: 'envoyee' }, MIDI),
      effacementPrevu({ fermeeLe: MIDI, syntheseParMail: 'en-attente' }, MIDI),
      effacementPrevu({ fermeeLe: MIDI, syntheseParMail: 'non-partie' }, MIDI),
      effacementPrevu({ fermeeLe: MIDI, syntheseParMail: null }, MIDI),
      effacementPrevu({ fermeeLe: null, syntheseParMail: null }, MIDI),
    ]).toEqual([new Date('2026-12-27T12:15:00.000Z'), null, null, null, null]);
  });
});
