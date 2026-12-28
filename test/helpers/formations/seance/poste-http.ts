import request from 'supertest';
import type { BilanEtudiant } from '../../../../src/modules/formations/application/bilan/bilan-etudiant';
import type { IImprimerieDuBilan } from '../../../../src/modules/formations/application/bilan/IImprimerieDuBilan.port';
import { IMPRIMERIE_DU_BILAN } from '../../../../src/modules/formations/domain/token';
import type { BaremeV2 } from '../../../../src/modules/formations/domain/contrats/bareme';
import type { Cours } from '../../../../src/modules/formations/domain/contrats/cours';
import type { PilotageEcran } from '../../../../src/modules/formations/domain/contrats/pilotage';
import type {
  ResultatsDeSeance,
  ValeurProduction,
} from '../../../../src/modules/formations/domain/contrats/resultats';
import type { AnswerValue } from '../../../../src/modules/formations/domain/notation/GradingCore';
import type { SessionRecord } from '../../../../src/modules/formations/domain/seance/acces/ISessions.repository';
import {
  EN_TETE_JETON,
  ParticipantTokenService,
} from '../../../../src/modules/formations/interfaces/etudiant/ParticipantToken.service';
import { creerCatalogueDeTest } from '../../../factories/formations/cours/cours.factory';
import {
  buildParticipantRecord,
  buildSessionRecord,
  createMockDepotsFormations,
} from '../../../factories/formations/formation.factory';
import { creerReponsesEnMemoire } from '../../../factories/formations/reponses-en-memoire.factory';
import { applicationDeLaSuite } from '../../http/nest-test-app';
import {
  installerSecretDeJalons,
  installerSecretDeSignature,
} from './env-formations';
import { FORMATEUR_DE_TEST } from './formations-banc-seance';
import {
  EN_TETE_IDENTITE,
  monterApplicationFormations,
  remettreLesCompteursAZero,
  routeFormations,
  serveurHttpDe,
  simulerSeance,
} from './formations-harness';

const SESSION_ID = 'c3333333-3333-4333-8333-333333333333';
const PARTICIPANT_ID = 'e5555555-5555-4555-8555-555555555555';

export interface CibleDuPoste {
  readonly cours: Cours;
  readonly bareme: BaremeV2;
  readonly question: { readonly id: string; readonly ecranId: string };
}

export function posteEnSeance(cible: CibleDuPoste) {
  const depots = createMockDepotsFormations();
  let reponses = creerReponsesEnMemoire();
  let seance: SessionRecord;
  installerSecretDeSignature();
  installerSecretDeJalons();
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
  const signer = (
    requete: request.Test,
    sessionDuJeton = SESSION_ID,
  ): request.Test =>
    requete.set(
      EN_TETE_JETON,
      app()
        .get(ParticipantTokenService)
        .sign(sessionDuJeton, PARTICIPANT_ID, 0),
    );
  const envoyer = (
    chemin: string,
    valeur: AnswerValue | ValeurProduction,
    sessionDuJeton = SESSION_ID,
  ): request.Test =>
    signer(
      request(serveurHttpDe(app())).post(
        routeFormations(`/sessions/${SESSION_ID}/${chemin}`),
      ),
      sessionDuJeton,
    ).send({ questionId: cible.question.id, valeur, dureeMs: 4000 });
  const lire = (chemin: string): request.Test =>
    signer(
      request(serveurHttpDe(app())).get(
        routeFormations(`/sessions/${SESSION_ID}/${chemin}`),
      ),
    );

  let imprime: BilanEtudiant | undefined;

  beforeEach(() => {
    imprime = undefined;
    jest
      .spyOn(
        app().get<IImprimerieDuBilan>(IMPRIMERIE_DU_BILAN),
        'imprimerLeBilan',
      )
      .mockImplementation((bilan) => {
        imprime = bilan;
        return Promise.resolve(Buffer.from('%PDF-1.7'));
      });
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
    produire: (valeur: ValeurProduction) => envoyer('productions', valeur),
    relire: () => lire('moi'),
    sujet: () => lire('sujet'),
    bilan: () => lire('bilan'),
    bilanEnPdf: () => lire('bilan/pdf'),
    bilanImprime: () => imprime,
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
