import request from 'supertest';
import type { PilotageEcran } from '../../../src/modules/formations/domain/contrats/pilotage';
import type { ResultatsDeSeance } from '../../../src/modules/formations/domain/contrats/resultats';
import { lireNombreSaisi } from '../../../src/modules/formations/domain/cours/formule/Formule';
import type { SessionRecord } from '../../../src/modules/formations/domain/seance/acces/ISessions.repository';
import { solutionFor } from '../../../src/modules/formations/domain/notation/Bareme';
import {
  NE_SAIT_PAS,
  type AnswerValue,
} from '../../../src/modules/formations/domain/notation/GradingCore';
import {
  EN_TETE_JETON,
  ParticipantTokenService,
} from '../../../src/modules/formations/interfaces/etudiant/ParticipantToken.service';
import { creerCatalogueDeTest } from '../../factories/formations/cours/cours.factory';
import {
  buildParticipantRecord,
  buildSessionRecord,
  createMockDepotsFormations,
} from '../../factories/formations/formation.factory';
import { creerReponsesEnMemoire } from '../../factories/formations/reponses-en-memoire.factory';
import {
  COURS_SERVIS_ET_BAREMES,
  VOTES_JUMELES,
  VOTES_SIMPLES,
  type VoteDUnCoursServi,
} from '../../factories/formations/votes-des-cours-servis.factory';
import {
  attendreRefus,
  codeDe,
  FORMATEUR_DE_TEST,
} from '../../helpers/formations/seance/formations-banc-seance';
import { installerSecretDeSignature } from '../../helpers/formations/seance/env-formations';
import {
  EN_TETE_IDENTITE,
  monterApplicationFormations,
  remettreLesCompteursAZero,
  routeFormations,
  serveurHttpDe,
  simulerSeance,
} from '../../helpers/formations/seance/formations-harness';
import { applicationDeLaSuite } from '../../helpers/http/nest-test-app';

const SESSION_ID = 'c3333333-3333-4333-8333-333333333333';
const AUTRE_SESSION_ID = 'd4444444-4444-4444-8444-444444444444';
const PARTICIPANT_ID = 'e5555555-5555-4555-8555-555555555555';

const solutionDe = ({ bareme, question }: VoteDUnCoursServi) => {
  const solution = solutionFor(bareme, bareme.tirages[0].seed, question.id);
  if (solution === null) {
    throw new Error(`Aucune solution pour ${question.id}`);
  }
  return solution;
};

function questionQui(
  parmi: readonly VoteDUnCoursServi[],
  convient: (question: VoteDUnCoursServi) => boolean,
): VoteDUnCoursServi {
  const trouvee = parmi.find(convient);
  if (trouvee === undefined) {
    throw new Error('Aucune question des cours publiés ne convient');
  }
  return trouvee;
}

const NOMBRES = COURS_SERVIS_ET_BAREMES.flatMap(({ cours, bareme }) =>
  bareme.questions
    .filter((question) => question.type === 'numeric')
    .map((question) => ({ cours, bareme, question })),
);
const PRODUCTIONS = COURS_SERVIS_ET_BAREMES.flatMap(({ cours, bareme }) =>
  bareme.questions
    .filter((question) => question.type === 'feuille')
    .map((question) => ({ cours, bareme, question })),
);
const auMoinsDeuxPieges = (vote: VoteDUnCoursServi): boolean =>
  solutionDe(vote).pieges.length >= 2;

const CHOIX = questionQui(VOTES_SIMPLES, auMoinsDeuxPieges);
const CHOIX_A_UN_DISTRACTEUR = questionQui(
  VOTES_SIMPLES,
  (vote) => solutionDe(vote).pieges.length === 1,
);
const VOTE_RETENU = questionQui(VOTES_JUMELES, auMoinsDeuxPieges);
const NOMBRE = questionQui(NOMBRES, () => true);
const FEUILLE = questionQui(PRODUCTIONS, () => true);

const juste = (cible: VoteDUnCoursServi): AnswerValue =>
  solutionDe(cible).valeur;
const NOMBRE_FAUX = Number(juste(NOMBRE)) + 12_345;
const fausse = (cible: VoteDUnCoursServi, rang = 0): AnswerValue =>
  cible === NOMBRE ? NOMBRE_FAUX : solutionDe(cible).pieges[rang].valeur;

describe.each([
  ['un choix', CHOIX],
  ['un nombre', NOMBRE],
])('ESS-1 · une seconde réponse, une seule, à %s', (_nature, cible) => {
  const poste = posteEnSeance(cible);

  it('garde le second essai juste à part et laisse la première réponse fausse', async () => {
    await poste.repondre(fausse(cible)).expect(201);
    const second = await poste.reprendre(juste(cible)).expect(201);

    expect(second.body).toMatchObject({ correcte: true });
    expect(await poste.reponseGardee()).toMatchObject({
      valeur: fausse(cible),
      correcte: false,
      secondEssai: {
        valeur: juste(cible),
        correcte: true,
        misconception: null,
      },
    });
    expect(await poste.resultatDuFormateur()).toMatchObject({
      total: 1,
      correctes: 0,
      part: 0,
    });
  });

  it('ouvre le second essai après « Je ne sais pas »', async () => {
    await poste.repondre(NE_SAIT_PAS).expect(201);
    await poste.reprendre(juste(cible)).expect(201);

    expect(await poste.reponseGardee()).toMatchObject({
      valeur: NE_SAIT_PAS,
      correcte: false,
      secondEssai: { correcte: true },
    });
  });

  it.each([
    ['« Je ne sais pas »', NE_SAIT_PAS],
    ['la même réponse que la première', fausse(cible)],
  ])('consomme un second essai faux : %s', async (_cas, valeur) => {
    await poste.repondre(fausse(cible)).expect(201);
    const second = await poste.reprendre(valeur).expect(201);

    expect(second.body).toMatchObject({ correcte: false });
    expect(await poste.reponseGardee()).toMatchObject({
      secondEssai: { valeur, correcte: false },
    });
    attendreRefus(
      await poste.reprendre(juste(cible)),
      409,
      'SECOND_ESSAI_DEJA_ENVOYE',
    );
  });

  it('n augmente jamais la maîtrise', async () => {
    await poste.repondre(fausse(cible)).expect(201);
    await poste.reprendre(juste(cible)).expect(201);

    expect(
      poste.depots.mastery.enregistrerTentative.mock.calls.map(
        ([{ reussi }]) => reussi,
      ),
    ).toEqual([false]);
  });

  it('refuse le second essai d une première réponse juste', async () => {
    await poste.repondre(juste(cible)).expect(201);

    const refus = await poste.reprendre(juste(cible));

    attendreRefus(refus, 409, 'REPONSE_DEJA_JUSTE');
    expect(messageDe(refus)).toBe(
      'Votre première réponse est juste : il n’y a rien à reprendre.',
    );
  });

  it('refuse un second essai sans première réponse', async () => {
    const refus = await poste.reprendre(juste(cible));

    attendreRefus(refus, 409, 'PREMIERE_REPONSE_ABSENTE');
    expect(messageDe(refus)).toBe(
      'Répondez d’abord à cette question : le second essai vient après une première réponse.',
    );
  });

  it('ne garde qu un seul de deux seconds essais simultanés', async () => {
    await poste.repondre(fausse(cible)).expect(201);

    const envois = await Promise.all([
      poste.reprendre(juste(cible)),
      poste.reprendre(NE_SAIT_PAS),
    ]);

    expect(envois.map(({ status }) => status).sort((a, b) => a - b)).toEqual([
      201, 409,
    ]);
    expect(envois.map(codeDe)).toContain('SECOND_ESSAI_DEJA_ENVOYE');
  });

  it('refuse un second essai une fois la correction révélée', async () => {
    await poste.repondre(fausse(cible)).expect(201);
    poste.piloter({ revele: true });

    attendreRefus(await poste.reprendre(juste(cible)), 409, 'PHASE_FERMEE');
    expect(await poste.reponseGardee()).toMatchObject({ secondEssai: null });
  });

  it.each([
    ['close', { etat: 'terminee' }, 'SEANCE_TERMINEE'],
    ['pas encore démarrée', { etat: 'attente' }, 'SEANCE_NON_DEMARREE'],
  ] as const)('refuse sur une séance %s', async (_cas, changement, code) => {
    await poste.repondre(fausse(cible)).expect(201);
    poste.changerLaSeance(changement);

    attendreRefus(await poste.reprendre(juste(cible)), 409, code);
  });

  it('refuse un participant évincé', async () => {
    await poste.repondre(fausse(cible)).expect(201);
    poste.evincer();

    attendreRefus(
      await poste.reprendre(juste(cible)),
      403,
      'PARTICIPANT_EVINCE',
    );
  });

  it('refuse le jeton d une autre séance', async () => {
    await poste.repondre(fausse(cible)).expect(201);

    const refus = await poste.reprendre(juste(cible), AUTRE_SESSION_ID);

    expect(refus.status).toBe(401);
    expect(await poste.reponseGardee()).toMatchObject({ secondEssai: null });
  });
});

describe('ESS-1 · une saisie illisible ne consomme pas l essai', () => {
  const poste = posteEnSeance(NOMBRE);

  it('refuse « abc », puis accepte le nombre écrit à la française', async () => {
    await poste.repondre(fausse(NOMBRE)).expect(201);

    attendreRefus(await poste.reprendre('abc'), 400, 'SAISIE_NON_NUMERIQUE');

    const saisie = String(juste(NOMBRE)).replace('.', ',');
    expect(lireNombreSaisi(saisie)).toBe(juste(NOMBRE));
    await poste.reprendre(saisie).expect(201);
    expect(await poste.reponseGardee()).toMatchObject({
      secondEssai: { valeur: juste(NOMBRE), correcte: true },
    });
  });
});

describe('ESS-1 · une option inconnue ne consomme pas l essai', () => {
  const poste = posteEnSeance(CHOIX);

  it('refuse l option hors de la question', async () => {
    await poste.repondre(fausse(CHOIX)).expect(201);

    expect((await poste.reprendre('option-inventee')).status).toBe(400);
    expect(await poste.reponseGardee()).toMatchObject({ secondEssai: null });
  });
});

describe('ESS-1 · une question à un seul distracteur ne se reprend pas', () => {
  const poste = posteEnSeance(CHOIX_A_UN_DISTRACTEUR);

  it.each([
    ['« Je ne sais pas »', NE_SAIT_PAS],
    ['une réponse fausse', fausse(CHOIX_A_UN_DISTRACTEUR)],
  ])('refuse le second essai après %s', async (_cas, premiere) => {
    await poste.repondre(premiere).expect(201);

    const refus = await poste.reprendre(juste(CHOIX_A_UN_DISTRACTEUR));

    attendreRefus(refus, 409, 'SECOND_ESSAI_IMPOSSIBLE');
    expect(messageDe(refus)).toBe(
      'Cette question n’a que deux réponses possibles : elle ne se reprend pas.',
    );
  });
});

describe('ESS-1 · un verdict retenu ne se devine pas', () => {
  const poste = posteEnSeance(VOTE_RETENU);

  it('répond le même refus à une première juste et à une première fausse', async () => {
    const refusApres = async (premiere: AnswerValue) => {
      poste.repartirDeZero();
      await poste.repondre(premiere).expect(201);
      const refus = await poste.reprendre(juste(VOTE_RETENU));
      return { statut: refus.status, corps: refus.body as unknown };
    };

    const apresJuste = await refusApres(juste(VOTE_RETENU));
    const apresFausse = await refusApres(fausse(VOTE_RETENU));

    expect(apresFausse).toEqual(apresJuste);
    expect(apresFausse).toMatchObject({
      statut: 409,
      corps: { code: 'VERDICT_RETENU' },
    });
  });

  it('répond ce refus avant toute première réponse', async () => {
    attendreRefus(
      await poste.reprendre(juste(VOTE_RETENU)),
      409,
      'VERDICT_RETENU',
    );
  });
});

describe('ESS-1 · une production garde sa règle de reprise', () => {
  const poste = posteEnSeance(FEUILLE);

  it('refuse une feuille par la route du second essai', async () => {
    expect((await poste.reprendre(NE_SAIT_PAS)).status).toBe(400);
  });
});

function messageDe(reponse: request.Response): unknown {
  return (reponse.body as { detail?: unknown }).detail;
}

function posteEnSeance(cible: VoteDUnCoursServi) {
  const depots = createMockDepotsFormations();
  let reponses = creerReponsesEnMemoire();
  let seance: SessionRecord;
  installerSecretDeSignature();
  const app = applicationDeLaSuite(() =>
    monterApplicationFormations(depots, creerCatalogueDeTest(cible.cours)),
  );
  const inscrit = buildParticipantRecord({
    id: PARTICIPANT_ID,
    sessionId: SESSION_ID,
    seed: cible.bareme.tirages[0].seed,
  });

  const changerLaSeance = (changement: Partial<SessionRecord>): void => {
    seance = { ...seance, ...changement };
    depots.sessions.findById.mockResolvedValue(seance);
  };
  const repartirDeZero = (): void => {
    reponses = creerReponsesEnMemoire();
    for (const nom of Object.keys(reponses) as (keyof typeof reponses)[]) {
      depots.answers[nom].mockImplementation(reponses[nom] as never);
    }
  };
  const envoyer = (
    chemin: string,
    valeur: AnswerValue,
    sessionDuJeton = SESSION_ID,
  ): request.Test =>
    request(serveurHttpDe(app()))
      .post(routeFormations(`/sessions/${SESSION_ID}/${chemin}`))
      .set(
        EN_TETE_JETON,
        app()
          .get(ParticipantTokenService)
          .sign(sessionDuJeton, PARTICIPANT_ID, 0),
      )
      .send({ questionId: cible.question.id, valeur, dureeMs: 4000 });

  beforeEach(() => {
    seance = buildSessionRecord({
      id: SESSION_ID,
      teacherId: FORMATEUR_DE_TEST,
      courseSlug: cible.cours.slug,
      bareme: cible.bareme,
      etat: 'en_cours',
      modeRythme: 'libre',
      intervalleLibre: null,
    });
    simulerSeance(depots, seance, inscrit);
    depots.participants.listBySession.mockResolvedValue([inscrit]);
    repartirDeZero();
    remettreLesCompteursAZero(app());
  });

  return {
    depots,
    changerLaSeance,
    repartirDeZero,
    repondre: (valeur: AnswerValue) => envoyer('answers', valeur),
    reprendre: (valeur: AnswerValue, sessionDuJeton?: string) =>
      envoyer('second-essai', valeur, sessionDuJeton),
    piloter: (pilotage: PilotageEcran): void =>
      changerLaSeance({
        pilotageEcrans: { [cible.question.ecranId]: pilotage },
      }),
    evincer: (): void => {
      depots.participants.findById.mockResolvedValue({
        ...inscrit,
        evinceLe: new Date(),
      });
    },
    reponseGardee: async () => (await reponses.listBySession(SESSION_ID))[0],
    resultatDuFormateur: async () => {
      const reponse = await request(serveurHttpDe(app()))
        .get(routeFormations(`/sessions/${SESSION_ID}/results`))
        .set(EN_TETE_IDENTITE, `${FORMATEUR_DE_TEST}:teacher`)
        .expect(200);
      return (reponse.body as ResultatsDeSeance).resultats.questions.find(
        ({ questionId }) => questionId === cible.question.id,
      );
    },
  };
}
