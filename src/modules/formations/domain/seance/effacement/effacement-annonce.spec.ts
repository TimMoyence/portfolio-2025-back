import { effacementPrevu } from './delais';

const DIX_HEURES = new Date('2026-12-28T10:00:00.000Z');

describe('HEU-1 · jamais une heure passée', () => {
  it.each([
    ['2026-12-28T10:02:00.000Z', '2026-12-28T10:15:00.000Z'],
    ['2026-12-28T11:00:00.000Z', '2026-12-28T11:00:00.000Z'],
  ])('lue à %s, annonce %s', (lecture, annoncee) => {
    expect(
      effacementPrevu(
        { fermeeLe: DIX_HEURES, syntheseParMail: 'envoyee' },
        new Date(lecture),
      ),
    ).toEqual(new Date(annoncee));
  });
});
