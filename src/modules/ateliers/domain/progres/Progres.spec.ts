import { partEntiere, progresDesFormations } from './Progres';

describe('PRG-2 · la part juste, en pourcentage entier', () => {
  it.each([
    [41, 100, 41],
    [1, 3, 33],
    [2, 3, 67],
    [0, 5, 0],
    [5, 5, 100],
    [1, 8, 13],
    [57, 200, 29],
  ])('%i sur %i → %i', (reussites, total, attendue) => {
    expect(partEntiere(reussites, total)).toBe(attendue);
  });

  it('sans donnée, aucune part', () => {
    expect(partEntiere(0, 0)).toBeUndefined();
  });

  it('sans aucun compte, les huit formations restent listées', () => {
    expect(progresDesFormations([], [])).toHaveLength(8);
  });

  it('un compte gardé pour une question retirée ne pèse plus', () => {
    const [premiere] = progresDesFormations(
      [
        {
          formation: 'automatiser-avec-ia',
          question: 'ancienne',
          essais: 4,
          avant: 1,
          apres: 2,
        },
      ],
      [],
    );

    expect(premiere).toEqual({
      formation: 'automatiser-avec-ia',
      casRefaits: 0,
      hypotheses: [
        { question: 'regle-verifiable', casRefaits: 0 },
        { question: 'place-du-doute', casRefaits: 0 },
        { question: 'consigne-cachee', casRefaits: 0 },
      ],
      atelier: { corrections: 0 },
    });
  });
});
