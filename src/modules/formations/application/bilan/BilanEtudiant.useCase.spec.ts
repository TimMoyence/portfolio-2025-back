import puppeteer from 'puppeteer';
import {
  buildProgressionEnigme,
  ENIGMES_DE_TEST,
  QUESTION_JUMELLE_TEST,
  QUESTION_PAIRS_TEST,
} from '../../../../../test/factories/formations/cours/cours.factory';
import {
  buildParticipantRecord,
  createMockRappelsServisRepo,
} from '../../../../../test/factories/formations/formation.factory';
import { installerSecretDeJalons } from '../../../../../test/helpers/formations/seance/env-formations';
import {
  BINAIRE,
  CALCUL,
  CALCUL_DE_LA_FEUILLE,
  COURS_DU_POSTE,
  FEUILLE,
  FEUILLE_FAUSSE,
  FEUILLE_JUSTE,
  LECON,
  monterLePoste,
  NOMBRE,
  PART,
  PART_SANS_EXPLICATION,
} from '../../../../../test/helpers/formations/seance/poste-etudiant';
import { CONFUSIONS } from '../../domain/cours/banque/confusions';
import type { BaremeV2 } from '../../domain/contrats/bareme';
import { NE_SAIT_PAS } from '../../domain/notation/GradingCore';
import { ImprimerieDuBilanService } from '../../infrastructure/ImprimerieDuBilan.service';
import type { BilanEtudiant, QuestionDuBilan } from './bilan-etudiant';
import { BilanEtudiantUseCase } from './BilanEtudiant.useCase';

jest.mock('puppeteer', () => ({
  __esModule: true,
  default: { launch: jest.fn() },
}));

const REPRIS = 'repris au second essai';
const A_VENIR = 'Correction à venir';
const SANS_CORRECTION = { calcul: null, bonneReponse: null, lecon: null };
const COFFRE = ENIGMES_DE_TEST[0];
const ENONCE = 'Sur 200 clients, 40 ont payé par carte. Quelle part ?';

const ids = (questions: readonly QuestionDuBilan[]): readonly string[] =>
  questions.map(({ questionId }) => questionId);
const toutes = (bilan: BilanEtudiant): readonly QuestionDuBilan[] => [
  ...bilan.acquis,
  ...bilan.aRevoir,
  ...bilan.aVenir,
  ...bilan.sansReponse,
];
const laQuestion = (bilan: BilanEtudiant, id: string) =>
  toutes(bilan).find(({ questionId }) => questionId === id);

function simulerChromium() {
  const pages: string[] = [];
  let ouvertes = 0;
  let maximum = 0;
  const navigateur = {
    newPage: () => {
      ouvertes += 1;
      maximum = Math.max(maximum, ouvertes);
      let html = '';
      return Promise.resolve({
        setContent: (contenu: string) => {
          html = contenu;
          return new Promise((resoudre) => setTimeout(resoudre, 2));
        },
        pdf: () => {
          pages.push(html);
          return Promise.resolve(Buffer.from(`%PDF ${html}`));
        },
        close: () => {
          ouvertes -= 1;
          return Promise.resolve();
        },
      });
    },
    close: () => Promise.resolve(),
  };
  const lancer = jest.spyOn(puppeteer, 'launch');
  lancer.mockReset();
  lancer.mockResolvedValue(navigateur as never);
  return { pages, lancer, maximum: () => maximum };
}

function monterLeBilan() {
  const poste = monterLePoste();
  const rappels = createMockRappelsServisRepo();
  const useCase = new BilanEtudiantUseCase(
    poste.participation,
    poste.answers,
    poste.escape,
    rappels,
    new ImprimerieDuBilanService(),
  );
  return {
    ...poste,
    rappels,
    bilan: () => useCase.execute(poste.identite),
    telecharger: () => useCase.telecharger(poste.identite),
  };
}

describe('ESS-4 · il repart avec son bilan', () => {
  installerSecretDeJalons();
  let poste: ReturnType<typeof monterLeBilan>;
  let chromium: ReturnType<typeof simulerChromium>;

  beforeEach(() => {
    chromium = simulerChromium();
    poste = monterLeBilan();
  });

  const repondreAuxCinq = async () => {
    await poste.repondre(PART, 'vingt');
    await poste.repondre(BINAIRE, 'oui');
    await poste.repondre(PART_SANS_EXPLICATION, 'quarante');
    await poste.reprendre(PART_SANS_EXPLICATION, 'vingt');
    await poste.repondre(NOMBRE, 500);
    await poste.reprendre(NOMBRE, 42);
    await poste.produire(FEUILLE, FEUILLE_JUSTE);
  };

  it('range quatre acquis dont un repris, et une question à revoir avec son calcul', async () => {
    await repondreAuxCinq();

    const bilan = await poste.bilan();

    expect([...ids(bilan.acquis)].sort((a, b) => a.localeCompare(b))).toEqual(
      [PART, BINAIRE, PART_SANS_EXPLICATION, FEUILLE].sort((a, b) =>
        a.localeCompare(b),
      ),
    );
    expect(
      bilan.acquis
        .filter(({ mention }) => mention === REPRIS)
        .map(({ questionId }) => questionId),
    ).toEqual([PART_SANS_EXPLICATION]);
    expect(bilan.aRevoir).toEqual([
      expect.objectContaining({
        questionId: NOMBRE,
        calcul: CALCUL,
        lecon: LECON,
      }),
    ]);
    expect(bilan.cours).toBe(COURS_DU_POSTE.titre);
  });

  it('laisse toutes les questions sans réponse quand rien n est répondu', async () => {
    const bilan = await poste.bilan();

    expect([bilan.acquis, bilan.aRevoir, bilan.aVenir]).toEqual([[], [], []]);
    expect(ids(bilan.sansReponse)).toEqual(
      expect.arrayContaining([PART, BINAIRE, NOMBRE, FEUILLE, COFFRE]),
    );
  });

  it('garde à reprendre une feuille fausse tant qu une soumission reste', async () => {
    await poste.produire(FEUILLE, FEUILLE_FAUSSE);

    expect((await poste.bilan()).aVenir).toEqual([
      expect.objectContaining({
        questionId: FEUILLE,
        mention: A_VENIR,
        aReprendre: true,
        ...SANS_CORRECTION,
      }),
    ]);
  });

  it('passe la même feuille à revoir, avec son calcul, une fois la séance close', async () => {
    await poste.produire(FEUILLE, FEUILLE_FAUSSE);
    poste.clore();

    expect((await poste.bilan()).aRevoir).toEqual([
      expect.objectContaining({
        questionId: FEUILLE,
        aReprendre: false,
        calcul: CALCUL_DE_LA_FEUILLE,
      }),
    ]);
  });

  it('compte acquise, sans mention, une feuille juste à la deuxième soumission', async () => {
    await poste.produire(FEUILLE, FEUILLE_FAUSSE);
    await poste.produire(FEUILLE, FEUILLE_JUSTE);

    expect((await poste.bilan()).acquis).toEqual([
      expect.objectContaining({ questionId: FEUILLE, mention: null }),
    ]);
  });

  it('compte acquise, sans mention, une énigme fausse puis résolue', async () => {
    await poste.tenter('10');
    poste.escape.listerProgressionDuParticipant.mockResolvedValue([
      buildProgressionEnigme({ tentatives: 2 }),
    ]);

    expect((await poste.bilan()).acquis).toEqual([
      expect.objectContaining({ questionId: COFFRE, mention: null }),
    ]);
  });

  it('garde retenu un vote jumelé non révélé, sans le dire à reprendre', async () => {
    await poste.repondre(QUESTION_PAIRS_TEST.id, NE_SAIT_PAS);

    expect((await poste.bilan()).aVenir).toEqual([
      expect.objectContaining({
        questionId: QUESTION_PAIRS_TEST.id,
        mention: A_VENIR,
        aReprendre: false,
        ...SANS_CORRECTION,
      }),
    ]);
  });

  it('ne montre la question jumelle qu une fois ouverte par le formateur', async () => {
    const jamaisOuverte = await poste.bilan();
    await poste.piloter({
      pilotage: { screenId: 'E-VOTE', phase: 'question-2' },
    });
    const ouverte = await poste.bilan();

    expect(ids(toutes(jamaisOuverte))).toContain(QUESTION_PAIRS_TEST.id);
    expect(ids(toutes(jamaisOuverte))).not.toContain(QUESTION_JUMELLE_TEST.id);
    expect(ids(ouverte.sansReponse)).toContain(QUESTION_JUMELLE_TEST.id);
  });

  it('garde à reprendre une première réponse fausse au second essai ouvert', async () => {
    await poste.repondre(PART, 'quarante');

    const bilan = await poste.bilan();

    expect(laQuestion(bilan, PART)).toMatchObject({
      mention: A_VENIR,
      aReprendre: true,
      ...SANS_CORRECTION,
    });
    expect(ids(bilan.aVenir)).toEqual([PART]);
  });

  describe('une question de rappel', () => {
    const RAPPEL = 'Q-BANQUE';

    beforeEach(async () => {
      const { bareme } = (await poste.sessions.findById('session-uuid')) as {
        bareme: BaremeV2;
      };
      poste.changer({
        bareme: {
          ...bareme,
          questions: [
            ...bareme.questions,
            { ...bareme.questions[0], id: RAPPEL, origine: 'banque' },
          ],
        },
      });
    });

    it('reste absente si elle n a jamais été tirée pour cet étudiant', async () => {
      const bilan = await poste.bilan();

      expect(ids(bilan.sansReponse)).toContain(PART);
      expect(ids(toutes(bilan))).not.toContain(RAPPEL);
    });

    it('compte sans réponse si elle a été tirée', async () => {
      poste.rappels.listerDuParticipant.mockResolvedValue([
        { questionId: RAPPEL } as never,
      ]);

      expect(ids((await poste.bilan()).sansReponse)).toContain(RAPPEL);
    });
  });

  describe('quand il s ouvre', () => {
    const dernier = COURS_DU_POSTE.ecrans.length - 1;

    it.each([
      [
        'le dernier écran est servi',
        { modeRythme: 'pilote', ecranCourant: dernier },
      ],
      [
        'le rythme est libre, sans intervalle',
        { modeRythme: 'libre', intervalleLibre: null, ecranCourant: 0 },
      ],
      ['la séance est close', { etat: 'terminee', ecranCourant: 0 }],
    ] as const)('sert le bilan quand %s', async (_cas, changement) => {
      poste.changer(changement);

      expect(ids((await poste.bilan()).sansReponse)).toContain(PART);
    });

    it.each([
      [
        'le dernier écran n est pas servi',
        { modeRythme: 'pilote', ecranCourant: dernier - 1 },
      ],
      [
        'l intervalle libre s arrête avant lui',
        {
          modeRythme: 'libre',
          intervalleLibre: { premier: 0, dernier: dernier - 1 },
        },
      ],
    ] as const)('refuse quand %s', async (_cas, changement) => {
      poste.changer(changement);

      await expect(poste.bilan()).rejects.toMatchObject({
        code: 'ECRAN_NON_SERVI',
      });
      await expect(poste.telecharger()).rejects.toMatchObject({
        code: 'ECRAN_NON_SERVI',
      });
    });

    it.each([
      ['revient en arrière', { ecran: dernier - 1 }],
      [
        'resserre le rythme libre',
        { mode: 'libre', intervalle: { premier: 0, dernier: dernier - 1 } },
      ],
    ] as const)(
      'reste servi, écran et PDF, quand le formateur %s',
      async (_cas, changement) => {
        poste.changer({ modeRythme: 'pilote', ecranCourant: 0 });
        await poste.piloter({ ecran: dernier });
        await poste.piloter(changement);

        expect(ids((await poste.bilan()).sansReponse)).toContain(PART);
        await expect(poste.telecharger()).resolves.toBeInstanceOf(Buffer);
      },
    );

    it('ne s ouvre pas pour un dernier écran préparé avant le début', async () => {
      poste.changer({ etat: 'attente', modeRythme: 'pilote' });
      await poste.piloter({ ecran: dernier });
      await poste.piloter({ ecran: 0 });
      poste.changer({ etat: 'en_cours' });

      await expect(poste.bilan()).rejects.toMatchObject({
        code: 'ECRAN_NON_SERVI',
      });
    });

    it('refuse, écran et PDF, une fois la séance effacée', async () => {
      poste.sessions.findById.mockResolvedValue(null);

      await expect(poste.bilan()).rejects.toThrow(
        'Cette séance est terminée et effacée',
      );
      await expect(poste.telecharger()).rejects.toThrow(
        'Cette séance est terminée et effacée',
      );
    });
  });

  describe('le PDF', () => {
    it('porte les questions, calculs et leçons de l écran', async () => {
      await repondreAuxCinq();
      const pdf = (await poste.telecharger()).toString('utf8');

      for (const attendu of [
        COURS_DU_POSTE.titre,
        ENONCE,
        CALCUL,
        LECON,
        REPRIS,
      ]) {
        expect(pdf).toContain(attendu);
      }
    });

    it('ne porte ni identifiant, ni note, ni libellé d expert, ni autre étudiant', async () => {
      const autre = buildParticipantRecord({
        id: 'autre',
        nom: 'Zimmermann',
        email: 'autre@example.com',
      });
      poste.participants.listBySession.mockResolvedValue([autre]);
      await repondreAuxCinq();
      const bilan = await poste.bilan();
      const pdf = (await poste.telecharger()).toString('utf8');

      expect(pdf).toContain(ENONCE);
      expect(
        [...ids(toutes(bilan)), autre.nom, autre.email].filter((interdit) =>
          pdf.includes(interdit),
        ),
      ).toEqual([]);
      expect(pdf).not.toMatch(/\/ ?20\b/);
      expect(
        Object.values(CONFUSIONS).filter(({ libelle }) =>
          pdf.includes(libelle),
        ),
      ).toEqual([]);
    });

    it('imprime trente bilans justes, deux pages à la fois au plus', async () => {
      await repondreAuxCinq();

      const pdfs = await Promise.all(
        Array.from({ length: 30 }, () => poste.telecharger()),
      );

      expect(
        pdfs.filter((pdf) => pdf.toString('utf8').includes(CALCUL)),
      ).toHaveLength(30);
      expect(chromium.maximum()).toBe(2);
    });

    it('rend le PDF à la demande suivante après un démarrage manqué', async () => {
      await repondreAuxCinq();
      chromium.lancer.mockRejectedValueOnce(new Error('Chromium absent'));

      await expect(poste.telecharger()).rejects.toThrow('Chromium absent');
      expect((await poste.telecharger()).toString('utf8')).toContain(CALCUL);
    });
  });
});
