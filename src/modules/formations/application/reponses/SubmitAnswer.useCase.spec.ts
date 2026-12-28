/* eslint-disable @typescript-eslint/unbound-method */
import { DomainValidationError } from '../../../../common/domain/errors/DomainValidationError';
import {
  buildCoursDuBaremeV1,
  creerCatalogueDeTest,
  tireurSequentiel,
} from '../../../../../test/factories/formations/cours/cours.factory';
import {
  buildCorrectionDExemple,
  buildCoursDeBriques,
  buildEcranDeBrique,
  buildQuestionnaireCorrigeSurPlace,
  EXPLICATIONS_SUR_PLACE,
} from '../../../../../test/factories/formations/cours/ecrans-stockes.factory';
import { questionsDe } from '../../domain/cours/structure/Cours';
import { lireCoursStocke } from '../../domain/cours/stockage/CoursStocke';
import { ouvrirTirages } from '../../domain/cours/tirage/OuvertureTirages';
import { tirerEnDetail } from '../../domain/cours/tirage/Tirage';
import {
  buildBaremeV2,
  buildParticipantRecord,
  buildSessionRecord,
  buildVoteBareme,
} from '../../../../../test/factories/formations/formation.factory';
import {
  creerDependancesDEnregistrement,
  monterEnregistrement,
  verifierContratDEnregistrement,
  type DependancesDEnregistrement,
} from '../../../../../test/helpers/formations/seance/enregistrement-de-reponse';
import {
  casDesVotes,
  COURS_SERVIS_ET_BAREMES,
  graineDuVote,
  VOTES_D_EPREUVE,
  VOTES_JUMELES,
  VOTES_SIMPLES,
  type VoteDUnCoursServi,
} from '../../../../../test/factories/formations/votes-des-cours-servis.factory';
import { solutionFor } from '../../domain/notation/Bareme';
import {
  phraseDeConfusion,
  phraseEtudiante,
} from '../../domain/cours/banque/confusions';
import type { PilotageEcran } from '../../domain/contrats/pilotage';
import { NE_SAIT_PAS } from '../../domain/notation/GradingCore';
import {
  AnswerAlreadySubmittedError,
  EcranNonServiError,
  ParticipantNotFoundError,
  PhaseFermeeError,
  SessionNotStartedError,
} from '../../domain/errors/FormationErrors';
import type { SubmitAnswerCommand } from '../dto/SubmitAnswer.command';
import { SubmitAnswerUseCase } from './SubmitAnswer.useCase';

const EN_RYTHME_LIBRE = {
  modeRythme: 'libre',
  intervalleLibre: null,
} as const;

describe('SubmitAnswerUseCase', () => {
  let deps: DependancesDEnregistrement;
  let sut: SubmitAnswerUseCase;

  const commande = {
    sessionId: 'session-uuid',
    participantId: 'participant-uuid',
    questionId: 'Q-CAP-03',
    valeur: 1338.23,
    dureeMs: 42000,
  };

  beforeEach(() => {
    deps = creerDependancesDEnregistrement(buildSessionRecord(EN_RYTHME_LIBRE));
    sut = monterEnregistrement(
      SubmitAnswerUseCase,
      deps,
      creerCatalogueDeTest(buildCoursDuBaremeV1()),
    );
  });

  const soumettre = () => sut.execute(commande);

  verifierContratDEnregistrement(() => ({
    dependances: deps,
    courseSlug: buildCoursDuBaremeV1().slug,
    executer: soumettre,
  }));

  const repondreA = (
    questionId: string,
    valeur: SubmitAnswerCommand['valeur'],
  ) => sut.execute({ ...commande, questionId, valeur });

  const attendreLaPhaseFermee = async (
    questionId: string,
    valeur: SubmitAnswerCommand['valeur'],
  ) => {
    await expect(repondreA(questionId, valeur)).rejects.toThrow(
      PhaseFermeeError,
    );
    expect(deps.answers.create).not.toHaveBeenCalled();
  };

  const monterSurLeCours = (
    cours: ReturnType<typeof lireCoursStocke>,
    seance: Parameters<typeof buildSessionRecord>[0],
  ) => {
    const bareme = ouvrirTirages(cours, tireurSequentiel(300));
    deps = creerDependancesDEnregistrement(
      buildSessionRecord({ ...seance, courseSlug: cours.slug, bareme }),
    );
    deps.participants.findById.mockResolvedValue(
      buildParticipantRecord({ seed: bareme.tirages[0].seed }),
    );
    sut = monterEnregistrement(
      SubmitAnswerUseCase,
      deps,
      creerCatalogueDeTest(cours),
    );
  };

  const soumettreEnDouble = async () => {
    deps.answers.existsFor.mockResolvedValue(true);
    await expect(soumettre()).rejects.toThrow(AnswerAlreadySubmittedError);
  };

  const sessionDeVote = (pieges?: Parameters<typeof buildVoteBareme>[0]) => {
    deps.sessions.findById.mockResolvedValue(
      buildSessionRecord({
        ...EN_RYTHME_LIBRE,
        bareme: buildVoteBareme(pieges),
      }),
    );
  };

  it('ne signale aucune activite quand la reponse est refusee', async () => {
    await soumettreEnDouble();
    expect(deps.cache.signalerActivite).not.toHaveBeenCalled();
  });

  it('accepte une reponse juste', async () => {
    const result = await soumettre();
    expect(result).toMatchObject({
      correcte: true,
      misconception: null,
      libelleConfusion: null,
    });
  });

  it('identifie la misconception d une reponse fausse et son libelle', async () => {
    const result = await sut.execute({ ...commande, valeur: 1300 });
    expect(result).toMatchObject({
      correcte: false,
      misconception: 'interet-simple',
      libelleConfusion: null,
    });
  });

  it('applique la tolerance relative du bareme', async () => {
    const result = await sut.execute({ ...commande, valeur: 1340 });
    expect(result.correcte).toBe(true);
  });

  it('corrige selon le seed du participant', async () => {
    deps.participants.findById.mockResolvedValue(
      buildParticipantRecord({ seed: 1002 }),
    );
    const result = await sut.execute({ ...commande, valeur: 1500 });
    expect(result.correcte).toBe(true);
  });

  it('refuse une seconde soumission sur la meme question', async () => {
    await soumettreEnDouble();
  });

  it('refuse une question absente du bareme', async () => {
    await expect(
      sut.execute({ ...commande, questionId: 'Q-INCONNU' }),
    ).rejects.toThrow(DomainValidationError);
  });

  it('refuse sans rendre la graine un participant dont le tirage manque au bareme', async () => {
    const graineAbsente = 7_654_321;
    deps.participants.findById.mockResolvedValue(
      buildParticipantRecord({ seed: graineAbsente }),
    );

    const refus = await sut
      .execute(commande)
      .catch((erreur: unknown) => erreur);

    expect(refus).toBeInstanceOf(DomainValidationError);
    expect((refus as DomainValidationError).message).not.toContain(
      String(graineAbsente),
    );
    expect(deps.answers.create).not.toHaveBeenCalled();
  });

  it('refuse une soumission sur une session que le formateur n a pas demarree', async () => {
    deps.sessions.findById.mockResolvedValue(
      buildSessionRecord({ etat: 'attente' }),
    );
    await expect(soumettre()).rejects.toThrow(SessionNotStartedError);
    expect(deps.answers.create).not.toHaveBeenCalled();
    expect(deps.mastery.enregistrerTentative).not.toHaveBeenCalled();
  });

  it('dit a l etudiant que la seance n a pas commence plutot que de refuser sans raison', async () => {
    deps.sessions.findById.mockResolvedValue(
      buildSessionRecord({ etat: 'attente' }),
    );
    await expect(soumettre()).rejects.toThrow(/pas encore commencé/);
  });

  it('refuse une soumission d un participant introuvable', async () => {
    deps.participants.findById.mockResolvedValue(null);
    await expect(soumettre()).rejects.toThrow(ParticipantNotFoundError);
  });

  it('refuse comme introuvable un participant retiré qui avait déjà répondu, sans révéler le doublon', async () => {
    deps.participants.findById.mockResolvedValue(null);
    deps.answers.existsFor.mockResolvedValue(true);
    await expect(soumettre()).rejects.toThrow(ParticipantNotFoundError);
  });

  it('enregistre une tentative reussie sur le concept de la question', async () => {
    await soumettre();
    expect(deps.mastery.enregistrerTentative).toHaveBeenCalledWith(
      expect.objectContaining({
        studentKey: '11111111-1111-4111-8111-111111111111',
        concept: 'capitalisation',
        reussi: true,
      }),
    );
  });

  it('enregistre une tentative ratee sans relire la maitrise existante', async () => {
    await sut.execute({ ...commande, valeur: 1300 });
    expect(deps.mastery.enregistrerTentative).toHaveBeenCalledWith(
      expect.objectContaining({ concept: 'capitalisation', reussi: false }),
    );
    expect(deps.mastery.findByStudentKey).not.toHaveBeenCalled();
  });

  it('enregistre la duree de reponse', async () => {
    await soumettre();
    expect(deps.answers.create).toHaveBeenCalledWith(
      expect.objectContaining({ dureeMs: 42000 }),
    );
  });

  it('lit au serveur la saisie brute d une question numérique, et l enregistre en nombre', async () => {
    const result = await sut.execute({ ...commande, valeur: ' 1 338,23 ' });

    expect(result.correcte).toBe(true);
    expect(deps.answers.create).toHaveBeenCalledWith(
      expect.objectContaining({ valeur: 1338.23 }),
    );
  });

  it.each(['douze', '', '   '])(
    'refuse par SAISIE_NON_NUMERIQUE la saisie « %s » que le lecteur ne lit pas en nombre',
    async (saisie) => {
      await expect(
        sut.execute({ ...commande, valeur: saisie }),
      ).rejects.toMatchObject({ code: 'SAISIE_NON_NUMERIQUE' });
      expect(deps.answers.create).not.toHaveBeenCalled();
    },
  );

  it('enregistre « je ne sais pas » d une question numérique sans le lire en nombre', async () => {
    const result = await sut.execute({ ...commande, valeur: NE_SAIT_PAS });

    expect(result.correcte).toBe(false);
    expect(deps.answers.create).toHaveBeenCalledWith(
      expect.objectContaining({ valeur: NE_SAIT_PAS }),
    );
  });

  it('refuse une valeur hors des options connues sur une question de vote', async () => {
    sessionDeVote([{ valeur: 'a', misconception: 'interet-simple' }]);
    await expect(
      sut.execute({ ...commande, valeur: '<img src=x onerror=alert(1)>' }),
    ).rejects.toThrow(DomainValidationError);
    expect(deps.answers.create).not.toHaveBeenCalled();
  });

  it('accepte je ne sais pas sur une question de vote', async () => {
    sessionDeVote();
    const result = await sut.execute({ ...commande, valeur: NE_SAIT_PAS });
    expect(result.correcte).toBe(false);
  });

  it('traduit une misconception connue de la banque par son libelle humain', async () => {
    sessionDeVote([{ valeur: 'a', misconception: 'base-arrivee' }]);
    const result = await sut.execute({ ...commande, valeur: 'a' });
    expect(result.libelleConfusion).toBe(phraseEtudiante('base-arrivee'));
  });

  describe('sur un barème v2', () => {
    beforeEach(() => {
      deps.sessions.findById.mockResolvedValue(
        buildSessionRecord({ bareme: buildBaremeV2() }),
      );
      deps.participants.findById.mockResolvedValue(
        buildParticipantRecord({ seed: 11 }),
      );
    });

    const PART_MARKETPLACE = 'b2-01-a2-part-marketplace';

    const projeterLEcranDeLaPart = () => {
      deps.sessions.findById.mockResolvedValue(
        buildSessionRecord({ bareme: buildBaremeV2(), ecranCourant: 13 }),
      );
    };

    it('refuse une reponse visant un ecran que le formateur n a pas projete', async () => {
      await expect(repondreA(PART_MARKETPLACE, 45.478261)).rejects.toThrow(
        EcranNonServiError,
      );
      expect(deps.answers.create).not.toHaveBeenCalled();
    });

    it('accepte la reponse une fois l ecran projete', async () => {
      projeterLEcranDeLaPart();

      const result = await repondreA(PART_MARKETPLACE, 45.478261);

      expect(result.correcte).toBe(true);
    });

    it('corrige un vote par son identifiant stable, dans les solutions communes', async () => {
      const result = await repondreA(
        'b2-01-a1-diagnostic',
        'plus-25-pct-ecd953a1',
      );

      expect(result.correcte).toBe(true);
    });

    it('corrige une question numérique par l écart de la graine du participant', async () => {
      projeterLEcranDeLaPart();
      deps.participants.findById.mockResolvedValue(
        buildParticipantRecord({ seed: 12 }),
      );

      const result = await repondreA(PART_MARKETPLACE, 12.5);

      expect(result.correcte).toBe(true);
    });

    it('refuse une production, qui a sa propre route', async () => {
      await expect(repondreA('b2-01-a4-feuille-canaux', 1)).rejects.toThrow(
        DomainValidationError,
      );
      expect(deps.answers.create).not.toHaveBeenCalled();
    });
  });

  describe('phases d un vote à question jumelle', () => {
    const bareme = buildBaremeV2({
      questions: [
        {
          id: 'Q-PRINCIPALE',
          type: 'vote',
          concept: 'evolutions-successives',
          noteCompte: true,
          ecranId: 'E-VOTE',
          rangEcran: 0,
          ouverture: 'principale',
        },
        {
          id: 'Q-JUMELLE',
          type: 'vote',
          concept: 'evolutions-successives',
          noteCompte: true,
          ecranId: 'E-VOTE',
          rangEcran: 0,
          ouverture: 'jumelle',
        },
      ],
      solutionsCommunes: {
        'Q-PRINCIPALE': { valeur: 'a', pieges: [] },
        'Q-JUMELLE': { valeur: 'b', pieges: [] },
      },
      tirages: [{ seed: 1001, ecarts: {} }],
    });

    const seanceEnPhase = (pilotage?: PilotageEcran) =>
      buildSessionRecord({
        bareme,
        pilotageEcrans: pilotage === undefined ? {} : { 'E-VOTE': pilotage },
      });

    it('accepte la principale avant toute phase pilotée', async () => {
      deps.sessions.findById.mockResolvedValue(seanceEnPhase());

      await repondreA('Q-PRINCIPALE', 'a');

      expect(deps.answers.create).toHaveBeenCalledWith(
        expect.objectContaining({ questionId: 'Q-PRINCIPALE', correcte: true }),
      );
    });

    it('refuse la question 2 avant qu elle soit ouverte', async () => {
      deps.sessions.findById.mockResolvedValue(seanceEnPhase());

      await attendreLaPhaseFermee('Q-JUMELLE', 'b');
    });

    it('M2 · ferme les deux questions dès la révélation', async () => {
      deps.sessions.findById.mockResolvedValue(
        seanceEnPhase({ phase: 'question-2', revele: true }),
      );

      await expect(repondreA('Q-PRINCIPALE', 'a')).rejects.toThrow(
        PhaseFermeeError,
      );
      await expect(repondreA('Q-JUMELLE', 'b')).rejects.toThrow(
        PhaseFermeeError,
      );
    });

    it('M2 · ouvre la question 2 seule', async () => {
      deps.sessions.findById.mockResolvedValue(
        seanceEnPhase({ phase: 'question-2' }),
      );

      await repondreA('Q-JUMELLE', 'b');

      expect(deps.answers.create).toHaveBeenCalledWith(
        expect.objectContaining({ questionId: 'Q-JUMELLE', correcte: true }),
      );
      await expect(repondreA('Q-PRINCIPALE', 'a')).rejects.toThrow(
        PhaseFermeeError,
      );
    });
  });

  describe('QA-12 · verdict d un vote des cours servis', () => {
    const CATALOGUE = creerCatalogueDeTest(
      ...COURS_SERVIS_ET_BAREMES.map(({ cours }) => cours),
    );
    const VERDICT_RETENU = {
      correcte: null,
      misconception: null,
      libelleConfusion: null,
      indice: null,
      secondEssaiOuvert: false,
      calcul: null,
      bonneReponse: null,
      lecon: null,
    };

    const repondreAuVote = (
      vote: VoteDUnCoursServi,
      pilotage?: PilotageEcran,
    ) => {
      const seed = graineDuVote(vote);
      deps.sessions.findById.mockResolvedValue(
        buildSessionRecord({
          ...EN_RYTHME_LIBRE,
          courseSlug: vote.cours.slug,
          bareme: vote.bareme,
          pilotageEcrans:
            pilotage === undefined ? {} : { [vote.question.ecranId]: pilotage },
        }),
      );
      deps.participants.findById.mockResolvedValue(
        buildParticipantRecord({ seed }),
      );
      const solution = solutionFor(vote.bareme, seed, vote.question.id);
      const valeur = solution?.pieges[0]?.valeur ?? solution?.valeur ?? '';
      return monterEnregistrement(SubmitAnswerUseCase, deps, CATALOGUE).execute(
        { ...commande, questionId: vote.question.id, valeur },
      );
    };

    const verdictEnregistre = (vote: VoteDUnCoursServi) => {
      const [[enregistre]] = deps.answers.create.mock.calls;
      return {
        correcte: enregistre.correcte,
        misconception: enregistre.misconception,
        libelleConfusion:
          tirerEnDetail(vote.cours, graineDuVote(vote)).indices[
            vote.question.id
          ]?.[0] ?? phraseDeConfusion(enregistre.misconception),
      };
    };

    const PRINCIPALES = VOTES_JUMELES.filter(
      ({ question }) => question.ouverture === 'principale',
    );
    const JUMELLES = VOTES_JUMELES.filter(
      ({ question }) => question.ouverture === 'jumelle',
    );

    it('trouve la principale et la jumelle de chaque vote jumelé', () => {
      expect(PRINCIPALES.length).toBeGreaterThan(0);
      expect(JUMELLES).toHaveLength(PRINCIPALES.length);
      expect(VOTES_D_EPREUVE.length).toBeGreaterThan(0);
    });

    it.each(casDesVotes([...PRINCIPALES, ...VOTES_D_EPREUVE]))(
      '%s : au premier vote ou dans une épreuve, enregistre le verdict sans le servir',
      async (_id, vote) => {
        const result = await repondreAuVote(vote);

        expect(result).toEqual(VERDICT_RETENU);
        expect(deps.answers.create).toHaveBeenCalledWith(
          expect.objectContaining({ correcte: expect.any(Boolean) }),
        );
        expect(deps.mastery.enregistrerTentative).toHaveBeenCalledTimes(1);
      },
    );

    it.each(casDesVotes(JUMELLES))(
      '%s : retient le verdict de la question 2, puis M2 · la ferme à la révélation',
      async (_id, vote) => {
        const aLaQuestion2 = await repondreAuVote(vote, {
          phase: 'question-2',
        });

        expect(aLaQuestion2).toEqual(VERDICT_RETENU);
        await expect(
          repondreAuVote(vote, { phase: 'question-2', revele: true }),
        ).rejects.toThrow(PhaseFermeeError);
      },
    );

    it.each(casDesVotes(VOTES_SIMPLES))(
      '%s : sert le verdict d un vote simple dès la réponse',
      async (_id, vote) => {
        const result = await repondreAuVote(vote);

        expect(result).toMatchObject(verdictEnregistre(vote));
      },
    );
  });

  describe('question corrigée par un écran projeté', () => {
    const numerique = buildEcranDeBrique('fp-numeric', { screenId: 'E-NUM' });
    const cours = lireCoursStocke(
      buildCoursDeBriques([numerique, buildCorrectionDExemple('E-NUM')]),
    );
    const [question] = questionsDe(cours.ecrans[0]);

    const repondreAuRang = (ecranCourant: number) => {
      monterSurLeCours(cours, { modeRythme: 'pilote', ecranCourant });
      return repondreA(question.id, 1);
    };

    it('accepte la réponse tant que la correction n est pas projetée', async () => {
      await expect(repondreAuRang(0)).resolves.toBeDefined();
    });

    it('refuse PHASE_FERMEE la réponse une fois la correction projetée, comme une production', async () => {
      await expect(repondreAuRang(1)).rejects.toThrow(PhaseFermeeError);
      expect(deps.answers.create).not.toHaveBeenCalled();
    });
  });

  describe('exercice corrigé sur place', () => {
    const questionnaire = buildQuestionnaireCorrigeSurPlace();
    const cours = lireCoursStocke(buildCoursDeBriques([questionnaire]));
    const [premiere, seconde] = EXPLICATIONS_SUR_PLACE;

    beforeEach(() => {
      monterSurLeCours(cours, {
        ...EN_RYTHME_LIBRE,
        pilotageEcrans: {
          [questionnaire.screenId]: { explicationsDevoilees: 1 },
        },
      });
    });

    it('refuse une réponse à une question déjà corrigée', async () => {
      await attendreLaPhaseFermee(premiere.reference, 'a');
    });

    it('accepte encore la question que le formateur n a pas corrigée', async () => {
      await repondreA(seconde.reference, 45.5);

      expect(deps.answers.create).toHaveBeenCalledWith(
        expect.objectContaining({ questionId: seconde.reference }),
      );
    });
  });
});
