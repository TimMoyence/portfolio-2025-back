import {
  mapperAuMoinsUn,
  type AuMoinsUn,
} from '../../../../src/common/domain/objets/au-moins-un';
import type {
  Cours,
  Ecran,
} from '../../../../src/modules/formations/domain/contrats/cours';
import type { ControlSessionChanges } from '../../../../src/modules/formations/domain/contrats/pilotage';
import type { ValeurProduction } from '../../../../src/modules/formations/domain/contrats/resultats';
import {
  questionNumerique,
  questionVote,
} from '../../../../src/modules/formations/domain/cours/structure/Cours';
import { ouvrirTirages } from '../../../../src/modules/formations/domain/cours/tirage/OuvertureTirages';
import type { AnswerValue } from '../../../../src/modules/formations/domain/notation/GradingCore';
import type { SessionRecord } from '../../../../src/modules/formations/domain/seance/acces/ISessions.repository';
import { ControlSessionUseCase } from '../../../../src/modules/formations/application/seance/pilotage/ControlSession.useCase';
import { TenterEnigmeUseCase } from '../../../../src/modules/formations/application/defis/TenterEnigme.useCase';
import { LireEtatParticipantUseCase } from '../../../../src/modules/formations/application/participants/LireEtatParticipant.useCase';
import { SubmitAnswerUseCase } from '../../../../src/modules/formations/application/reponses/SubmitAnswer.useCase';
import { SubmitProductionUseCase } from '../../../../src/modules/formations/application/reponses/SubmitProduction.useCase';
import { SecondEssaiUseCase } from '../../../../src/modules/formations/application/reponses/second-essai/SecondEssai.useCase';
import {
  buildCoursAvecProductions,
  buildEcranDEnigmes,
  buildEcranDeVoteJumele,
  creerCatalogueDeTest,
  creerParticipationEnSeance,
  ENIGMES_DE_TEST,
  PARCOURS_DE_TEST,
  tireurSequentiel,
} from '../../../factories/formations/cours/cours.factory';
import {
  buildParticipantRecord,
  buildSessionRecord,
  createMockEscapeRepo,
  createMockFreeResponsesRepo,
  createMockMasteryRepo,
  createMockParticipantsRepo,
  createMockPulsesRepo,
  createMockRappelsServisRepo,
  createMockSessionsRepo,
  createMockSessionStateCache,
} from '../../../factories/formations/formation.factory';
import { creerReponsesEnMemoire } from '../../../factories/formations/reponses-en-memoire.factory';

export const INDICE_DU_PIEGE =
  '40 est un nombre de clients. Quelle part des 200 représente-t-il ?';
export const CALCUL = '40 ÷ 200 = 0,2, soit 20 %';
export const CALCUL_DE_LA_FEUILLE = `D2 : ${CALCUL}\nD3 : ${CALCUL}`;
export const LECON = 'Proportion : la partie sur le tout';

export const PART = 'Q-PART';
export const PART_SANS_EXPLICATION = 'Q-PART-SANS-EXPLICATION';
export const BINAIRE = 'Q-BINAIRE';
export const NOMBRE = 'Q-NOMBRE';
export const FEUILLE = 'Q-TEST-FEUILLE';
export const CLASSEMENT = 'Q-TEST-CLASSEMENT';

const voteDeLaPart = (id: string) =>
  questionVote({
    id,
    concept: 'proportion',
    noteCompte: true,
    donnees: () => ({}),
    enonce: () => 'Sur 200 clients, 40 ont payé par carte. Quelle part ?',
    bonne: () => 'vingt',
    bonneLibelle: () => '20 %',
    pieges: [
      {
        confusion: 'valeur-confondue-avec-taux',
        libelle: () => '40 %',
        optionId: () => 'quarante',
        indice: INDICE_DU_PIEGE,
      },
      {
        confusion: 'base-inversee',
        libelle: () => '500 %',
        optionId: () => 'cinq-cents',
      },
    ],
  });

const QUESTIONS: Ecran = {
  id: 'E-QUESTIONS',
  titre: 'Atelier',
  diffusion: 'seance',
  brique: 'questionnaire',
  dureeMinutes: 5,
  concepts: ['proportion'],
  notes: 'Atelier',
  intitule: 'Atelier',
  regime: 'ouvert',
  ordre: 'fixe',
  questions: [
    voteDeLaPart(PART),
    voteDeLaPart(PART_SANS_EXPLICATION),
    questionVote({
      id: BINAIRE,
      concept: 'proportion',
      noteCompte: true,
      donnees: () => ({}),
      enonce: () => '40 clients sur 200, est-ce 20 % ?',
      bonne: () => 'oui',
      bonneLibelle: () => 'Oui',
      pieges: [
        {
          confusion: 'valeur-confondue-avec-taux',
          libelle: () => 'Non',
          optionId: () => 'non',
        },
      ],
    }),
    questionNumerique({
      id: NOMBRE,
      concept: 'proportion',
      noteCompte: true,
      donnees: () => ({}),
      enonce: () => '40 clients sur 200 : quelle part, en % ?',
      unite: '%',
      solution: () => 20,
      tolerance: { type: 'absolue', valeur: 0.05 },
      pieges: [{ confusion: 'base-inversee', valeur: () => 500 }],
    }),
  ],
  correctionSurPlace: {
    explications: [
      { reference: PART, texte: CALCUL },
      { reference: BINAIRE, texte: CALCUL },
      { reference: NOMBRE, texte: CALCUL },
    ],
  },
};
const LECON_DU_COURS: Ecran = {
  id: 'E-LECON',
  titre: LECON,
  diffusion: 'seance',
  brique: 'fp-pro',
  dureeMinutes: 2,
  concepts: ['proportion'],
  notes: 'Leçon',
  proprietes: {
    metier: 'Assistant de gestion',
    situation: 'La partie sur le tout.',
    geste: null,
    consequence: null,
  },
};

const expliquer = (ecran: Ecran, ...references: AuMoinsUn<string>): Ecran => ({
  ...ecran,
  correctionSurPlace: {
    explications: mapperAuMoinsUn(references, (reference) => ({
      reference,
      texte: CALCUL,
    })),
  },
});
const PRODUCTIONS = buildCoursAvecProductions();
const JUMELE = buildEcranDeVoteJumele();
const COFFRE = buildEcranDEnigmes();
const [PREMIER, ...SUITE] = PRODUCTIONS.ecrans.filter(
  ({ id }) => id !== JUMELE.id,
);
export const COURS_DU_POSTE: Cours = {
  ...PRODUCTIONS,
  ecrans: [
    PREMIER,
    ...SUITE.map((ecran) =>
      ecran.id === 'E-FEUILLE' ? expliquer(ecran, 'D2', 'D3') : ecran,
    ),
    JUMELE,
    expliquer(COFFRE, ENIGMES_DE_TEST[0]),
    QUESTIONS,
    LECON_DU_COURS,
  ],
  remediations: {
    'valeur-confondue-avec-taux': 'E-LECON',
    'taux-valeur-facteur-cent': 'E-LECON',
    'base-inversee': 'E-LECON',
    'moyenne-simple-des-taux': 'E-LECON',
  },
};
const BAREME = ouvrirTirages(COURS_DU_POSTE, tireurSequentiel());
export const FEUILLE_JUSTE: ValeurProduction = {
  type: 'feuille',
  cellules: { D2: '=(C2-B2)/B2', D3: '=(C3-B3)/B3' },
};
export const FEUILLE_FAUSSE: ValeurProduction = {
  type: 'feuille',
  cellules: { D2: '=(C2-B2)/B2*100', D3: '=(C3-B3)/B3*100' },
};

export function monterLePoste() {
  const answers = creerReponsesEnMemoire();
  const sessions = createMockSessionsRepo();
  const participants = createMockParticipantsRepo();
  const mastery = createMockMasteryRepo();
  const escape = createMockEscapeRepo();
  let seance: SessionRecord = buildSessionRecord({
    courseSlug: COURS_DU_POSTE.slug,
    bareme: BAREME,
    etat: 'en_cours',
    modeRythme: 'libre',
    intervalleLibre: null,
  });
  const changer = (changement: Partial<SessionRecord>): void => {
    seance = { ...seance, ...changement };
    sessions.findById.mockResolvedValue(seance);
  };
  changer({});
  participants.findById.mockResolvedValue(
    buildParticipantRecord({ seed: BAREME.tirages[0].seed }),
  );
  sessions.update.mockImplementation((_id, changement) => {
    changer(changement);
    return Promise.resolve(seance);
  });
  const cache = createMockSessionStateCache();
  const catalogue = creerCatalogueDeTest(COURS_DU_POSTE);
  const participation = creerParticipationEnSeance({
    sessions,
    participants,
    cache,
    catalogue,
  });
  const pupitre = new ControlSessionUseCase(sessions, cache, catalogue);
  const identite = {
    sessionId: 'session-uuid',
    participantId: 'participant-uuid',
  };
  const envoi = (questionId: string, valeur: AnswerValue) => ({
    ...identite,
    questionId,
    valeur,
    dureeMs: 4000,
  });
  const premiere = new SubmitAnswerUseCase(participation, answers, mastery);
  const seconde = new SecondEssaiUseCase(participation, answers, mastery);
  const production = new SubmitProductionUseCase(
    participation,
    answers,
    mastery,
  );
  const enigme = new TenterEnigmeUseCase(
    participation,
    answers,
    mastery,
    escape,
  );
  const etat = new LireEtatParticipantUseCase(
    participation,
    answers,
    createMockFreeResponsesRepo(),
    createMockPulsesRepo(),
    escape,
    createMockRappelsServisRepo(),
  );
  return {
    identite,
    participation,
    answers,
    sessions,
    participants,
    escape,
    changer,
    piloter: (changements: ControlSessionChanges) =>
      pupitre.apply(identite.sessionId, seance.teacherId, changements),
    repondre: (questionId: string, valeur: AnswerValue) =>
      premiere.execute(envoi(questionId, valeur)),
    reprendre: (questionId: string, valeur: AnswerValue) =>
      seconde.execute(envoi(questionId, valeur)),
    produire: (questionId: string, valeur: ValeurProduction) =>
      production.execute({ ...identite, questionId, valeur, dureeMs: 4000 }),
    tenter: (reponse: string) =>
      enigme.execute({
        ...identite,
        parcoursId: PARCOURS_DE_TEST,
        enigmeId: ENIGMES_DE_TEST[0],
        reponse,
        dureeMs: 4000,
      }),
    reveler: (ecranId: string) =>
      changer({ pilotageEcrans: { [ecranId]: { revele: true } } }),
    clore: () => changer({ etat: 'terminee' }),
    relire: async (questionId: string) =>
      (await etat.execute(identite)).reponses.find(
        (reponse) => reponse.questionId === questionId,
      ),
  };
}
