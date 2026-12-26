import type { ProgresDUneFormation } from '../../../../src/modules/ateliers/domain/progres/Progres';
import {
  applicationDesProgres,
  JETON_FORMATEUR,
  progresEnMemoire,
} from '../../../helpers/formations/ateliers/montage-des-progres';

const FORMATION = 'prompt-grand-public';

describe('PRG-2 · seul l’administrateur lit l’avant et l’après', () => {
  const { comptes, depot } = progresEnMemoire();
  const { lire } = applicationDesProgres(() => depot);

  const progresDe = async (
    formation: string,
  ): Promise<ProgresDUneFormation | undefined> => {
    const { body } = await lire().expect(200);
    return (body as ProgresDUneFormation[]).find(
      (progres) => progres.formation === formation,
    );
  };

  const refaits = (
    question: string,
    essais: number,
    avant: number,
    apres: number,
    formation = FORMATION,
  ) => ({ formation, question, essais, avant, apres });

  it.each([
    [100, 41, 72, 41, 72],
    [3, 1, 2, 33, 67],
    [5, 0, 5, 0, 100],
    [200, 57, 114, 29, 57],
  ])(
    '%i cas refaits, %i justes avant et %i après → %i %% puis %i %%',
    async (essais, avant, apres, partAvant, partApres) => {
      comptes.questions = [refaits('expert', essais, avant, apres)];

      expect(await progresDe(FORMATION)).toMatchObject({
        casRefaits: essais,
        avant: partAvant,
        apres: partApres,
      });
    },
  );

  it('additionne les questions et garde le détail, dans l’ordre de la formation', async () => {
    comptes.questions = [
      refaits('reflechis', 1, 0, 1),
      refaits('expert', 3, 3, 3),
    ];

    const progres = await progresDe(FORMATION);

    expect(progres).toMatchObject({ casRefaits: 4, avant: 75, apres: 100 });
    expect(progres?.hypotheses).toEqual([
      { question: 'expert', casRefaits: 3, avant: 100, apres: 100 },
      { question: 'tout-dire', casRefaits: 0 },
      { question: 'tu-es-sur', casRefaits: 0 },
      { question: 'exigences', casRefaits: 0 },
      { question: 'pourboire', casRefaits: 0 },
      { question: 'reflechis', casRefaits: 1, avant: 0, apres: 100 },
    ]);
  });

  it('sépare l’atelier et son refaire, critères à vérifier exclus', async () => {
    comptes.ateliers = [
      { atelier: FORMATION, corrections: 2, reussis: 3, aRevoir: 1 },
      {
        atelier: `${FORMATION}-refaire`,
        corrections: 1,
        reussis: 0,
        aRevoir: 0,
      },
    ];

    expect((await progresDe(FORMATION))?.atelier).toEqual({
      corrections: 3,
      premier: 75,
    });
  });

  it('dit qu’un atelier est corrigé même quand tout reste à vérifier', async () => {
    comptes.ateliers = [
      { atelier: FORMATION, corrections: 1, reussis: 0, aRevoir: 0 },
    ];

    expect((await progresDe(FORMATION))?.atelier).toEqual({ corrections: 1 });
  });

  it('sert une formation à cas réel sans cas refait avec ses seuls ateliers', async () => {
    comptes.ateliers = [
      {
        atelier: 'prouver-son-code-avec-une-ia',
        corrections: 1,
        reussis: 3,
        aRevoir: 1,
      },
      {
        atelier: 'prouver-son-code-avec-une-ia-refaire',
        corrections: 1,
        reussis: 4,
        aRevoir: 1,
      },
    ];

    expect(await progresDe('prouver-son-code-avec-une-ia')).toEqual({
      formation: 'prouver-son-code-avec-une-ia',
      casRefaits: 0,
      hypotheses: [
        { question: 'exemple-attendu', casRefaits: 0 },
        { question: 'rouge-d-abord', casRefaits: 0 },
        { question: 'sortie-montree', casRefaits: 0 },
      ],
      atelier: { corrections: 2, premier: 75, refaire: 80 },
    });
  });

  it('liste toujours les huit formations, sans part ni 0 % quand rien n’est compté', async () => {
    const { body, text } = await lire().expect(200);

    expect(
      (body as ProgresDUneFormation[]).map(({ formation }) => formation),
    ).toEqual([
      'automatiser-avec-ia',
      'audit-seo-diy',
      'prouver-son-code-avec-une-ia',
      'prompt-grand-public',
      'prompt-decideurs',
      'prompt-developpeurs',
      'ia-contredit-ia-developpeurs',
      'ia-contredit-ia-decideurs',
    ]);
    expect(text).not.toMatch(/"(?:avant|apres|premier|refaire)"/);
  });

  it.each([
    ['sans session', null, 401],
    ['formateur', JETON_FORMATEUR, 403],
  ])('refuse %s, sans un chiffre', async (_cas, jeton, statut) => {
    comptes.questions = [refaits('expert', 100, 41, 72)];

    const { status, text } = await lire(jeton);

    expect(status).toBe(statut);
    expect(text).not.toContain('casRefaits');
    expect(await progresDe(FORMATION)).toMatchObject({ casRefaits: 100 });
  });
});
