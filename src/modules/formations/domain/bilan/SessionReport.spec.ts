import { buildCoursAuCahierDeRegles } from '../../../../../test/factories/formations/cours-temoins/cours-de-relecture.factory';
import {
  buildCoursAuTirageEnErreur,
  buildCoursDeTest,
  tireurSequentiel,
} from '../../../../../test/factories/formations/cours/cours.factory';
import {
  buildAnswerRecord,
  buildBaremeDeQuestions,
  buildFreeResponseRecord,
  buildIncidentInput,
  buildParticipantRecord,
  buildSessionRecord,
  detailsDeFeuilleSansReponse,
} from '../../../../../test/factories/formations/formation.factory';
import { ESPACE_FINE_INSECABLE } from '../../../../common/domain/texte/nettoyage/sans-espaces-typographiques';
import { libelleDeConfusion } from '../cours/banque/confusions';
import { ouvrirTirages } from '../cours/tirage/OuvertureTirages';
import { tirer } from '../cours/tirage/Tirage';
import { NE_SAIT_PAS } from '../notation/GradingCore';
import type { AnswerRecord } from '../reponses/IAnswers.repository';
import type { IncidentRecord } from '../participants/IIncidents.repository';
import { buildRapportSession } from './SessionReport';
import type { SessionReportInput } from './SessionReport';

function buildIncidentRecord(
  overrides: Partial<IncidentRecord> = {},
): IncidentRecord {
  return { id: 'incident-uuid', ...buildIncidentInput(), ...overrides };
}

function rapportDe(overrides: Partial<SessionReportInput> = {}) {
  return buildRapportSession({
    session: buildSessionRecord(),
    cours: null,
    participants: [],
    answers: [],
    incidents: [],
    reponsesLibres: [],
    avertir: () => undefined,
    ...overrides,
  });
}

function conceptsFragilesDe(
  rapport: ReturnType<typeof rapportDe>,
): readonly string[] {
  return rapport.conceptsFragiles.map(({ concept }) => concept);
}

function completionDUnSeulParticipant(
  questionIds: readonly string[],
  reponses: readonly Partial<AnswerRecord>[],
): number {
  return rapportDe({
    session: buildSessionRecord({
      bareme: buildBaremeDeQuestions(questionIds),
    }),
    participants: [buildParticipantRecord({ id: 'p1' })],
    answers: reponses.map((reponse) =>
      buildAnswerRecord({ participantId: 'p1', ...reponse }),
    ),
  }).participants[0].completion;
}

function deuxParticipants() {
  return [
    buildParticipantRecord({ id: 'p1' }),
    buildParticipantRecord({ id: 'p2', email: 'b@example.com' }),
  ];
}

describe('buildRapportSession', () => {
  it('compte une reponse fausse dans la completion, pas seulement une reponse juste', () => {
    const rapport = rapportDe({
      participants: [buildParticipantRecord({ id: 'p1' })],
      answers: [buildAnswerRecord({ participantId: 'p1', correcte: false })],
    });

    expect(rapport.participants[0].completion).toBe(1);
  });

  it('compte je ne sais pas comme une reponse et une question sans reponse pour zero', () => {
    expect(
      completionDUnSeulParticipant(
        ['Q-1', 'Q-2', 'Q-3', 'Q-4'],
        [
          { questionId: 'Q-1' },
          { questionId: 'Q-2', valeur: NE_SAIT_PAS, correcte: false },
        ],
      ),
    ).toBe(0.5);
  });

  it('QA-06 · compte un « je ne sais pas » a une production comme une reponse, a zero', () => {
    expect(
      completionDUnSeulParticipant(
        ['Q-FEUILLE', 'Q-VOTE'],
        [
          {
            questionId: 'Q-FEUILLE',
            valeur: { type: 'feuille', neSaitPas: true },
            correcte: false,
            score: 0,
            details: detailsDeFeuilleSansReponse(),
          },
        ],
      ),
    ).toBe(0.5);
  });

  it('exclut les questions non notees du denominateur de completion', () => {
    const session = buildSessionRecord({
      bareme: {
        version: 1,
        graineReference: 9_999_999,
        questions: [
          {
            id: 'Q-1',
            type: 'numeric',
            concept: 'capitalisation',
            noteCompte: true,
          },
          {
            id: 'Q-2',
            type: 'numeric',
            concept: 'actualisation',
            noteCompte: false,
          },
        ],
        tirages: [],
      },
    });

    const rapport = rapportDe({
      session,
      participants: [buildParticipantRecord({ id: 'p1' })],
      answers: [buildAnswerRecord({ participantId: 'p1', questionId: 'Q-1' })],
    });

    expect(rapport.participants[0].completion).toBe(1);
  });

  it('reprend la date de fermeture de la session quand elle existe', () => {
    const fermeeLe = new Date('2026-09-11T10:00:00.000Z');
    const rapport = rapportDe({ session: buildSessionRecord({ fermeeLe }) });

    expect(rapport.fermeeLe).toBe(fermeeLe);
  });

  it('ne date pas la fermeture d une session encore ouverte', () => {
    const rapport = rapportDe({
      session: buildSessionRecord({ fermeeLe: null }),
    });

    expect(rapport.fermeeLe).toBeNull();
  });

  it('signale un concept sous 70 pourcent de reussite comme fragile', () => {
    const rapport = rapportDe({
      answers: [
        buildAnswerRecord({ concept: 'interet-simple', correcte: false }),
        buildAnswerRecord({ concept: 'interet-simple', correcte: false }),
        buildAnswerRecord({ concept: 'interet-simple', correcte: true }),
      ],
    });

    expect(conceptsFragilesDe(rapport)).toContain('interet-simple');
  });

  it('sert chaque concept fragile avec son libellé et les participants qui s y sont trompés au moins une fois, du plus touché au moins touché', () => {
    const rapport = rapportDe({
      answers: (
        [
          ['p1', 'suite-geometrique', false, null],
          ['p1', 'hors-banque', false, null],
          ['p1', 'hors-banque', false, null],
          ['p2', 'hors-banque', false, 0.5],
          ['p3', 'hors-banque', true, null],
        ] as const
      ).map(([participantId, concept, correcte, score]) =>
        buildAnswerRecord({ participantId, concept, correcte, score }),
      ),
    });

    expect(rapport.conceptsFragiles).toEqual([
      { concept: 'hors-banque', libelle: 'hors-banque', effectif: 2 },
      {
        concept: 'suite-geometrique',
        libelle: 'Suite géométrique',
        effectif: 1,
      },
    ]);
  });

  it('n inclut pas un concept dont la reussite atteint 70 pourcent ou plus', () => {
    const rapport = rapportDe({
      answers: [
        buildAnswerRecord({ concept: 'actualisation', correcte: true }),
        buildAnswerRecord({ concept: 'actualisation', correcte: true }),
        buildAnswerRecord({ concept: 'actualisation', correcte: true }),
        buildAnswerRecord({ concept: 'actualisation', correcte: true }),
        buildAnswerRecord({ concept: 'actualisation', correcte: false }),
      ],
    });

    expect(conceptsFragilesDe(rapport)).not.toContain('actualisation');
  });

  it('lit la réussite d un concept comme la part d une question : des feuilles à 0,9 de score ne sont pas fragiles', () => {
    const rapport = rapportDe({
      answers: Array.from({ length: 10 }, () =>
        buildAnswerRecord({ concept: 'tableur', correcte: false, score: 0.9 }),
      ),
    });

    expect(conceptsFragilesDe(rapport)).not.toContain('tableur');
  });

  it('sert les incidents de chaque participant dans l ordre du temps, avec leur type, leur heure et leur contexte', () => {
    const rapport = rapportDe({
      participants: deuxParticipants(),
      incidents: [
        buildIncidentRecord({
          participantId: 'p1',
          type: 'paste_attempt',
          horodatage: new Date('2026-09-11T10:05:00.000Z'),
          contexte: { champ: 'reponse', longueur: 42, bloque: true },
        }),
        buildIncidentRecord({
          participantId: 'p1',
          type: 'tab_hidden',
          horodatage: new Date('2026-09-11T10:01:00.000Z'),
          contexte: null,
        }),
        buildIncidentRecord({ participantId: 'p2' }),
      ],
    });

    const p1 = rapport.participants.find(
      (participant) => participant.email === 'theo.martin@example.com',
    );
    expect(p1?.incidents).toEqual([
      {
        type: 'tab_hidden',
        horodatage: '2026-09-11T10:01:00.000Z',
        contexte: null,
      },
      {
        type: 'paste_attempt',
        horodatage: '2026-09-11T10:05:00.000Z',
        contexte: { champ: 'reponse', longueur: 42, bloque: true },
      },
    ]);
  });

  it('ne sert du contexte d un incident que ses valeurs scalaires', () => {
    const rapport = rapportDe({
      participants: deuxParticipants(),
      incidents: [
        buildIncidentRecord({
          participantId: 'p1',
          contexte: {
            duree: 1200,
            imbrique: { cle: 'x' },
            liste: [1],
            infini: Number.POSITIVE_INFINITY,
            indefini: Number.NaN,
          },
        }),
      ],
    });

    expect(rapport.participants[0]?.incidents[0]?.contexte).toEqual({
      duree: 1200,
    });
  });

  it('mesure la completion de chaque participant sur les questions notees, sans note ni reference de cohorte', () => {
    const questions = Array.from({ length: 9 }, (_, rang) => `Q-${rang + 1}`);
    const rapport = rapportDe({
      session: buildSessionRecord({
        bareme: buildBaremeDeQuestions(questions),
      }),
      participants: deuxParticipants(),
      answers: [
        ...questions.map((questionId) =>
          buildAnswerRecord({ participantId: 'p1', questionId }),
        ),
        ...questions
          .slice(1)
          .map((questionId) =>
            buildAnswerRecord({ participantId: 'p2', questionId }),
          ),
      ],
    });

    expect(rapport.participants.map(({ completion }) => completion)).toEqual([
      1,
      8 / 9,
    ]);
    expect(rapport.participants[0]).not.toHaveProperty('note');
    expect(rapport.participants[0]).not.toHaveProperty('sousSeuil');
  });

  it('range les reponses d un etudiant dans l ordre des questions du bareme, quel que soit leur ordre d ecriture', () => {
    const session = buildSessionRecord({
      bareme: buildBaremeDeQuestions(['Q-1', 'Q-2', 'Q-3']),
    });
    const ecrite = (id: string, questionId: string) =>
      buildAnswerRecord({ id, participantId: 'p1', questionId });

    const rapport = rapportDe({
      session,
      participants: [buildParticipantRecord({ id: 'p1' })],
      answers: [
        ecrite('a1', 'Q-HORS-B'),
        ecrite('a2', 'Q-3'),
        ecrite('a3', 'Q-1'),
        ecrite('a4', 'Q-HORS-A'),
        ecrite('a5', 'Q-2'),
      ],
    });

    expect(
      rapport.participants[0].reponses.map((reponse) => reponse.questionId),
    ).toEqual(['Q-1', 'Q-2', 'Q-3', 'Q-HORS-B', 'Q-HORS-A']);
  });

  describe('lecture des reponses d un etudiant', () => {
    const CONFUSION = 'hausse-baisse-symetriques';
    const cours = buildCoursDeTest();
    const bareme = ouvrirTirages(cours, tireurSequentiel());
    const graine = bareme.tirages[0].seed;
    const tirage = tirer(cours, graine);
    const rappel = tirage.solutions['Q-TEST-RAPPEL'];
    const vote = tirage.solutions['Q-TEST-VOTE'];
    const optionPiegee = String(
      vote.pieges.find((piege) => piege.misconception === CONFUSION)?.valeur,
    );
    const optionJuste = String(rappel.valeur);
    const participant = buildParticipantRecord({ id: 'p1', seed: graine });

    const ecriteAuTirage = (overrides: Partial<AnswerRecord>) =>
      buildAnswerRecord({ participantId: 'p1', seed: graine, ...overrides });

    const rapportDuTirage = (
      answers: AnswerRecord[],
      overrides: Partial<SessionReportInput> = {},
    ) =>
      rapportDe({
        session: buildSessionRecord({ courseSlug: cours.slug, bareme }),
        cours,
        participants: [participant],
        answers,
        ...overrides,
      });

    const premiereReponseDe = (overrides: Partial<AnswerRecord>) =>
      rapportDe({
        participants: [buildParticipantRecord({ id: 'p1' })],
        answers: [buildAnswerRecord({ participantId: 'p1', ...overrides })],
      }).participants[0].reponses[0];

    const reponsesLues = (overrides: Partial<SessionReportInput> = {}) =>
      rapportDuTirage(
        [
          ecriteAuTirage({ questionId: 'Q-TEST-RAPPEL', valeur: optionJuste }),
          ecriteAuTirage({
            questionId: 'Q-TEST-VOTE',
            valeur: optionPiegee,
            correcte: false,
            misconception: CONFUSION,
          }),
          ecriteAuTirage({ questionId: 'Q-TEST-NUM', valeur: 12500.5 }),
          ecriteAuTirage({
            questionId: 'Q-TEST-NUM-2',
            valeur: NE_SAIT_PAS,
            correcte: false,
          }),
        ],
        overrides,
      ).participants[0].reponses.map((reponse) => ({
        questionId: reponse.questionId,
        reponse: reponse.reponse,
        libelleConfusion: reponse.libelleConfusion,
      }));

    it('lit un vote par le libelle de l option du tirage de l etudiant et la confusion par son libelle', () => {
      expect(reponsesLues()).toEqual(
        expect.arrayContaining([
          {
            questionId: 'Q-TEST-RAPPEL',
            reponse: 'plus bas qu’au départ',
            libelleConfusion: null,
          },
          {
            questionId: 'Q-TEST-VOTE',
            reponse: 'revenu au prix de départ',
            libelleConfusion: libelleDeConfusion(CONFUSION),
          },
        ]),
      );
    });

    it('REF-03 · garde telle quelle une option hors du tirage, une clé héritée ou une question sans options', () => {
      const lues = rapportDuTirage([
        ecriteAuTirage({
          questionId: 'Q-TEST-VOTE',
          valeur: 'option-inconnue',
        }),
        ecriteAuTirage({ questionId: 'Q-TEST-RAPPEL', valeur: 'toString' }),
        ecriteAuTirage({ questionId: 'Q-HORS-COURS', valeur: 'texte libre' }),
      ]).participants[0].reponses.map(({ questionId, reponse }) => ({
        questionId,
        reponse,
      }));

      expect(lues).toEqual(
        expect.arrayContaining([
          { questionId: 'Q-TEST-VOTE', reponse: 'option-inconnue' },
          { questionId: 'Q-TEST-RAPPEL', reponse: 'toString' },
          { questionId: 'Q-HORS-COURS', reponse: 'texte libre' },
        ]),
      );
    });

    it('D-04 · écrit une valeur numérique à la française, milliers compris, et je ne sais pas en toutes lettres', () => {
      expect(reponsesLues()).toEqual(
        expect.arrayContaining([
          {
            questionId: 'Q-TEST-NUM',
            reponse: `12${ESPACE_FINE_INSECABLE}500,5`,
            libelleConfusion: null,
          },
          {
            questionId: 'Q-TEST-NUM-2',
            reponse: 'Je ne sais pas',
            libelleConfusion: null,
          },
        ]),
      );
    });

    it('lit une production par la part de ses attendus justes', () => {
      const lue = premiereReponseDe({
        questionId: 'Q-TEST-FEUILLE',
        valeur: { type: 'feuille', cellules: { D2: '=(C2-B2)/B2' } },
        score: 0.5,
        details: [
          { cle: 'D2', juste: true, confusion: null },
          { cle: 'D3', juste: false, confusion: 'base-arrivee' },
        ],
      });

      expect(lue.reponse).toBe('Feuille : 1/2 cellules justes');
      expect(lue.valeur).toBe('feuille');
    });

    it('lit une production declaree « je ne sais pas » sans compter d attendu', () => {
      const lue = premiereReponseDe({
        questionId: 'Q-TEST-CLASSEMENT',
        valeur: { type: 'classement', neSaitPas: true },
        score: 0,
        details: [
          { cle: 'carte-1', juste: false, confusion: null },
          { cle: 'carte-2', juste: false, confusion: null },
        ],
      });

      expect(lue.reponse).toBe('Classement : je ne sais pas');
    });

    it('ne lit jamais une propriete heritee comme libelle d option', () => {
      const [lue] = rapportDuTirage([
        ecriteAuTirage({ questionId: 'constructor', valeur: 'name' }),
      ]).participants[0].reponses;

      expect(lue.reponse).toBe('name');
    });

    it('garde l identifiant de l option quand le cours n est plus au catalogue', () => {
      expect(reponsesLues({ cours: null })).toEqual(
        expect.arrayContaining([
          {
            questionId: 'Q-TEST-VOTE',
            reponse: optionPiegee,
            libelleConfusion: libelleDeConfusion(CONFUSION),
          },
        ]),
      );
    });

    it('garde le rapport et l identifiant de l option, sur un seul avertissement sans graine ni donnee personnelle, quand le tirage du cours echoue', () => {
      const avertir = jest.fn();
      const graineTemoin = 1_357_913;
      const temoin = buildParticipantRecord({
        id: 'participant-temoin-uuid',
        seed: graineTemoin,
        prenom: 'Ines',
        nom: 'Lefebvre',
        email: 'ines.lefebvre@example.com',
      });

      const rapport = rapportDe({
        session: buildSessionRecord({ courseSlug: cours.slug, bareme }),
        cours: buildCoursAuTirageEnErreur(),
        participants: [participant, temoin],
        answers: [
          buildAnswerRecord({
            participantId: temoin.id,
            questionId: 'Q-TEST-VOTE',
            valeur: optionPiegee,
            seed: graineTemoin,
            correcte: false,
            misconception: CONFUSION,
          }),
        ],
        avertir,
      });

      expect(rapport.participants[1].reponses[0].reponse).toBe(optionPiegee);
      expect(avertir).toHaveBeenCalledTimes(1);
      const [message] = avertir.mock.calls[0] as [string];
      expect(message).toContain('RangeError');
      [
        String(graineTemoin),
        temoin.id,
        temoin.prenom,
        temoin.nom,
        temoin.email,
      ].forEach((donnee) => expect(message).not.toContain(donnee));
    });

    it('garde l identifiant de l option quand le cours a change depuis l ouverture', () => {
      const derive = {
        ...bareme,
        tirages: [
          {
            seed: graine,
            ecarts: { 'Q-TEST-VOTE': { ...vote, valeur: 'o9' } },
          },
        ],
      };

      expect(
        reponsesLues({
          session: buildSessionRecord({
            courseSlug: cours.slug,
            bareme: derive,
          }),
        }),
      ).toEqual(
        expect.arrayContaining([
          {
            questionId: 'Q-TEST-RAPPEL',
            reponse: optionJuste,
            libelleConfusion: null,
          },
        ]),
      );
    });
  });

  describe('V6 · règles du cahier et ce qui reste flou, rédigés en réponses libres', () => {
    const CAHIER = 'B3-01-A3-12-CAHIER-DE-REGLES';
    const FLOU = 'B3-01-A3-13-CE-QUI-RESTE-FLOU';
    const libre = (
      participantId: string,
      screenId: string,
      activityId: string,
    ) =>
      buildFreeResponseRecord({
        participantId,
        screenId,
        activityId,
        response: `Règle de ${participantId} pour ${activityId}`,
      });
    const activitesRenduesAP1 = (
      cours: SessionReportInput['cours'],
      reponsesLibres: SessionReportInput['reponsesLibres'],
    ): string[] =>
      rapportDe({
        cours,
        participants: [buildParticipantRecord({ id: 'p1' })],
        reponsesLibres,
      }).participants[0].reponsesLibres.map(({ activityId }) => activityId);

    it('rend à chaque participant ses seules réponses libres, dans l’ordre des écrans puis des activités du cours', () => {
      const rapport = rapportDe({
        cours: buildCoursAuCahierDeRegles(),
        participants: deuxParticipants(),
        reponsesLibres: [
          libre('p1', FLOU, 'b3-01-a3-flou:ce-qui-reste-flou'),
          libre('p2', CAHIER, 'b3-01-a3-regles:regle-visualiser'),
          libre('p1', CAHIER, 'b3-01-a3-regles:regle-decider'),
          libre('p1', CAHIER, 'b3-01-a3-regles:regle-visualiser'),
        ],
      });

      expect(
        rapport.participants.map((participant) =>
          participant.reponsesLibres.map(({ activityId }) => activityId),
        ),
      ).toEqual([
        [
          'b3-01-a3-regles:regle-visualiser',
          'b3-01-a3-regles:regle-decider',
          'b3-01-a3-flou:ce-qui-reste-flou',
        ],
        ['b3-01-a3-regles:regle-visualiser'],
      ]);
      expect(rapport.participants[1].reponsesLibres).toEqual([
        {
          screenId: CAHIER,
          activityId: 'b3-01-a3-regles:regle-visualiser',
          enonce: 'Écran fp-pro',
          reponse: 'Règle de p2 pour b3-01-a3-regles:regle-visualiser',
        },
      ]);
    });

    it('classe une écriture hors des activités libres, comme une tentative de défi, au rang de son écran', () => {
      const activites = activitesRenduesAP1(buildCoursAuCahierDeRegles(), [
        libre('p1', FLOU, 'b3-01-a3-flou:ce-qui-reste-flou'),
        libre('p1', 'B3-01-A2-01-VOTE-FAMILLE', 'defi-de-l-ecran'),
        libre('p1', CAHIER, 'b3-01-a3-regles:regle-visualiser'),
      ]);

      expect(activites).toEqual([
        'defi-de-l-ecran',
        'b3-01-a3-regles:regle-visualiser',
        'b3-01-a3-flou:ce-qui-reste-flou',
      ]);
    });

    it('garde l’ordre de saisie quand le cours de la séance est introuvable', () => {
      const activites = activitesRenduesAP1(null, [
        libre('p1', FLOU, 'b3-01-a3-flou:ce-qui-reste-flou'),
        libre('p1', CAHIER, 'b3-01-a3-regles:regle-visualiser'),
      ]);

      expect(activites).toEqual([
        'b3-01-a3-flou:ce-qui-reste-flou',
        'b3-01-a3-regles:regle-visualiser',
      ]);
    });
  });
});
