import { INestApplication, type Provider } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Test as ModuleDeTest, type TestingModule } from '@nestjs/testing';
import {
  ThrottlerGuard,
  ThrottlerModule,
  ThrottlerStorage,
  type ThrottlerStorageService,
} from '@nestjs/throttler';
import { request as requeteNode, type IncomingMessage } from 'node:http';
import request from 'supertest';
import type { Test } from 'supertest';
import { appliquerLesTraitementsGlobaux } from '../../../../src/common/interfaces/http/traitements-globaux';
import { PREFIXE_API_PAR_DEFAUT } from '../../../../src/config/prefixe-api';
import { enregistrerLesReponsesServies } from '../../http/reponses-servies';
import { lecteurDeTrames, type EvenementFlux } from './trames-sse';
import { EntretienDesSeancesUseCase } from '../../../../src/modules/formations/application/seance/effacement/EntretienDesSeances.useCase';
import { RemettreLaSyntheseUseCase } from '../../../../src/modules/formations/application/seance/effacement/RemettreLaSynthese.useCase';
import type { IEntretienDesSeancesRepository } from '../../../../src/modules/formations/domain/seance/effacement/IEntretienDesSeances.repository';
import { CloseSessionUseCase } from '../../../../src/modules/formations/application/seance/pilotage/CloseSession.useCase';
import { ControlSessionUseCase } from '../../../../src/modules/formations/application/seance/pilotage/ControlSession.useCase';
import { GetSessionResultsUseCase } from '../../../../src/modules/formations/application/seance/pilotage/GetSessionResults.useCase';
import { JoinSessionUseCase } from '../../../../src/modules/formations/application/participants/JoinSession.useCase';
import { LireCoursPublicUseCase } from '../../../../src/modules/formations/application/cours/LireCoursPublic.useCase';
import { LireLivretUseCase } from '../../../../src/modules/formations/application/cours/LireLivret.useCase';
import { LireDerouleUseCase } from '../../../../src/modules/formations/application/seance/lecture/LireDeroule.useCase';
import { LireSujetUseCase } from '../../../../src/modules/formations/application/cours/LireSujet.useCase';
import { ListFreeResponsesUseCase } from '../../../../src/modules/formations/application/seance/lecture/ListFreeResponses.useCase';
import { ListSessionParticipantsUseCase } from '../../../../src/modules/formations/application/seance/lecture/ListSessionParticipants.useCase';
import { ManageTeacherAnnotationsUseCase } from '../../../../src/modules/formations/application/seance/lecture/ManageTeacherAnnotations.useCase';
import { OpenSessionUseCase } from '../../../../src/modules/formations/application/seance/pilotage/OpenSession.useCase';
import { RecordIncidentsUseCase } from '../../../../src/modules/formations/application/seance/RecordIncidents.useCase';
import { SaveFreeResponseUseCase } from '../../../../src/modules/formations/application/reponses/SaveFreeResponse.useCase';
import { StreamSessionUseCase } from '../../../../src/modules/formations/application/seance/pilotage/StreamSession.useCase';
import { BilanEtudiantUseCase } from '../../../../src/modules/formations/application/bilan/BilanEtudiant.useCase';
import { SecondEssaiUseCase } from '../../../../src/modules/formations/application/reponses/second-essai/SecondEssai.useCase';
import { ImprimerieDuBilanService } from '../../../../src/modules/formations/infrastructure/ImprimerieDuBilan.service';
import { SubmitAnswerUseCase } from '../../../../src/modules/formations/application/reponses/SubmitAnswer.useCase';
import { DeclarerJalonUseCase } from '../../../../src/modules/formations/application/defis/DeclarerJalon.useCase';
import { DefisUseCase } from '../../../../src/modules/formations/application/defis/Defis.useCase';
import { LectureDeSeance } from '../../../../src/modules/formations/application/seance/lecture/LectureDeSeance';
import { ParticipationEnSeance } from '../../../../src/modules/formations/application/participants/ParticipationEnSeance';
import { EvincerParticipantUseCase } from '../../../../src/modules/formations/application/participants/EvincerParticipant.useCase';
import { LireRappelsUseCase } from '../../../../src/modules/formations/application/defis/LireRappels.useCase';
import { ReadmettreParticipantUseCase } from '../../../../src/modules/formations/application/participants/ReadmettreParticipant.useCase';
import { LibererPosteUseCase } from '../../../../src/modules/formations/application/participants/LibererPoste.useCase';
import { SyntheseRappelsUseCase } from '../../../../src/modules/formations/application/seance/lecture/SyntheseRappels.useCase';
import { LireEtatParticipantUseCase } from '../../../../src/modules/formations/application/participants/LireEtatParticipant.useCase';
import { SubmitProductionUseCase } from '../../../../src/modules/formations/application/reponses/SubmitProduction.useCase';
import { EvaluerFeuilleUseCase } from '../../../../src/modules/formations/application/reponses/EvaluerFeuille.useCase';
import { EvaluerTableauUseCase } from '../../../../src/modules/formations/application/reponses/EvaluerTableau.useCase';
import { EvaluerMachineUseCase } from '../../../../src/modules/formations/application/reponses/EvaluerMachine.useCase';
import { TelechargerPieceJointeUseCase } from '../../../../src/modules/formations/application/seance/TelechargerPieceJointe.useCase';
import { TenterEnigmeUseCase } from '../../../../src/modules/formations/application/defis/TenterEnigme.useCase';
import type { IAnswersRepository } from '../../../../src/modules/formations/domain/reponses/IAnswers.repository';
import type { IEscapeRepository } from '../../../../src/modules/formations/domain/progression/IEscape.repository';
import type { IFormationMailer } from '../../../../src/modules/formations/domain/bilan/IFormationMailer.port';
import type { IPulsesRepository } from '../../../../src/modules/formations/domain/progression/IPulses.repository';
import type { IRappelsServisRepository } from '../../../../src/modules/formations/domain/progression/IRappelsServis.repository';
import type { IFreeResponsesRepository } from '../../../../src/modules/formations/domain/reponses/IFreeResponses.repository';
import type { IIncidentsRepository } from '../../../../src/modules/formations/domain/participants/IIncidents.repository';
import type { IMasteryRepository } from '../../../../src/modules/formations/domain/progression/IMastery.repository';
import type {
  IParticipantsRepository,
  ParticipantRecord,
} from '../../../../src/modules/formations/domain/participants/IParticipants.repository';
import type {
  ISessionsRepository,
  SessionRecord,
} from '../../../../src/modules/formations/domain/seance/acces/ISessions.repository';
import type { ITeacherAnnotationsRepository } from '../../../../src/modules/formations/domain/participants/ITeacherAnnotations.repository';
import type { Cours } from '../../../../src/modules/formations/domain/contrats/cours';
import type { ICatalogueCours } from '../../../../src/modules/formations/domain/cours/ICatalogueCours.port';
import {
  ANSWERS_REPOSITORY,
  CATALOGUE_COURS,
  CLASSEURS_DE_COURS,
  ENTRETIEN_DES_SEANCES,
  FORMATION_MAILER,
  IMPRIMERIE_DU_BILAN,
  FREE_RESPONSES_REPOSITORY,
  INCIDENTS_REPOSITORY,
  MASTERY_REPOSITORY,
  PARTICIPANTS_REPOSITORY,
  ESCAPE_REPOSITORY,
  PULSES_REPOSITORY,
  RAPPELS_SERVIS_REPOSITORY,
  SESSION_STATE_CACHE,
  SESSIONS_REPOSITORY,
  TEACHER_ANNOTATIONS_REPOSITORY,
} from '../../../../src/modules/formations/domain/token';
import { ClasseursSurDisque } from '../../../../src/modules/formations/infrastructure/classeurs/ClasseursSurDisque';
import { SessionStateCacheService } from '../../../../src/modules/formations/infrastructure/seance/SessionStateCache.service';
import { CodeScanProtectionService } from '../../../../src/modules/formations/interfaces/etudiant/CodeScanProtection.service';
import { FormationsAnnotationsController } from '../../../../src/modules/formations/interfaces/presentateur/FormationsAnnotations.controller';
import { FormationsCatalogController } from '../../../../src/modules/formations/interfaces/FormationsCatalog.controller';
import { FormationsLivretController } from '../../../../src/modules/formations/interfaces/presentateur/FormationsLivret.controller';
import { FormationsParticipantsController } from '../../../../src/modules/formations/interfaces/FormationsParticipants.controller';
import { FormationsPresenterController } from '../../../../src/modules/formations/interfaces/presentateur/FormationsPresenter.controller';
import { FormationsStudentController } from '../../../../src/modules/formations/interfaces/etudiant/FormationsStudent.controller';
import {
  EN_TETE_JETON,
  ParticipantTokenService,
} from '../../../../src/modules/formations/interfaces/etudiant/ParticipantToken.service';
import {
  createMockDepotsFormations,
  createMockFormationMailer,
} from '../../../factories/formations/formation.factory';
import {
  buildCoursDeTest,
  creerCatalogueDeTest,
} from '../../../factories/formations/cours/cours.factory';
import { installerEnvFormations, type EnvFormations } from './env-formations';
import {
  DELAI_OUVERTURE_CONTEXTE_MS,
  ouvrirContexteFormations,
  type ContexteFormations,
} from './formations-db';
import {
  authentificationReelle,
  EN_TETE_IDENTITE,
  signerLesIdentitesDeTest,
} from '../../base/identite-reelle';
import {
  ADRESSE_BOUCLE_LOCALE,
  ecouterEnBoucleLocale,
  fermerApplication,
  portDe,
  serveurHttpDe,
} from '../../http/nest-test-app';

export { EN_TETE_IDENTITE, serveurHttpDe };

export const routeFormations = (chemin: string): string =>
  `/${PREFIXE_API_PAR_DEFAUT}/formations${chemin}`;

const COURS_FORMATION_TEST = buildCoursDeTest({
  slug: 'b2-01-traitement-information-chiffree',
});
const CATALOGUE_FORMATIONS_TEST = creerCatalogueDeTest(COURS_FORMATION_TEST);

export function coursPublie(slug: string): Cours {
  if (slug !== COURS_FORMATION_TEST.slug) {
    throw new Error(`Le cours ${slug} est absent du catalogue publie`);
  }
  return COURS_FORMATION_TEST;
}

const FENETRE_THROTTLE_MS = 60_000;
const LIMITE_THROTTLE_PAR_DEFAUT = 30;

export interface DepotsFormations {
  sessions: ISessionsRepository;
  entretien: IEntretienDesSeancesRepository;
  participants: IParticipantsRepository;
  answers: IAnswersRepository;
  incidents: IIncidentsRepository;
  mastery: IMasteryRepository;
  freeResponses: IFreeResponsesRepository;
  annotations: ITeacherAnnotationsRepository;
  escape: IEscapeRepository;
  pulses: IPulsesRepository;
  rappels: IRappelsServisRepository;
  mailer: IFormationMailer;
}

export const CONTROLEURS_FORMATIONS = [
  FormationsPresenterController,
  FormationsParticipantsController,
  FormationsAnnotationsController,
  FormationsStudentController,
  FormationsCatalogController,
  FormationsLivretController,
];

export function fournisseursFormations(
  depots: DepotsFormations,
  catalogue: ICatalogueCours,
): Provider[] {
  return [
    OpenSessionUseCase,
    ControlSessionUseCase,
    CloseSessionUseCase,
    RemettreLaSyntheseUseCase,
    EntretienDesSeancesUseCase,
    { provide: ENTRETIEN_DES_SEANCES, useValue: depots.entretien },
    GetSessionResultsUseCase,
    JoinSessionUseCase,
    SubmitAnswerUseCase,
    SecondEssaiUseCase,
    BilanEtudiantUseCase,
    SubmitProductionUseCase,
    EvaluerFeuilleUseCase,
    EvaluerTableauUseCase,
    EvaluerMachineUseCase,
    TenterEnigmeUseCase,
    ParticipationEnSeance,
    LectureDeSeance,
    DeclarerJalonUseCase,
    DefisUseCase,
    LireEtatParticipantUseCase,
    EvincerParticipantUseCase,
    ReadmettreParticipantUseCase,
    LibererPosteUseCase,
    LireRappelsUseCase,
    SyntheseRappelsUseCase,
    RecordIncidentsUseCase,
    StreamSessionUseCase,
    LireSujetUseCase,
    LireDerouleUseCase,
    TelechargerPieceJointeUseCase,
    LireCoursPublicUseCase,
    LireLivretUseCase,
    ManageTeacherAnnotationsUseCase,
    ListSessionParticipantsUseCase,
    ListFreeResponsesUseCase,
    SaveFreeResponseUseCase,
    ParticipantTokenService,
    CodeScanProtectionService,
    { provide: SESSIONS_REPOSITORY, useValue: depots.sessions },
    { provide: PARTICIPANTS_REPOSITORY, useValue: depots.participants },
    { provide: ANSWERS_REPOSITORY, useValue: depots.answers },
    { provide: INCIDENTS_REPOSITORY, useValue: depots.incidents },
    { provide: MASTERY_REPOSITORY, useValue: depots.mastery },
    { provide: FREE_RESPONSES_REPOSITORY, useValue: depots.freeResponses },
    { provide: TEACHER_ANNOTATIONS_REPOSITORY, useValue: depots.annotations },
    { provide: ESCAPE_REPOSITORY, useValue: depots.escape },
    { provide: PULSES_REPOSITORY, useValue: depots.pulses },
    { provide: RAPPELS_SERVIS_REPOSITORY, useValue: depots.rappels },
    { provide: FORMATION_MAILER, useValue: depots.mailer },
    { provide: IMPRIMERIE_DU_BILAN, useClass: ImprimerieDuBilanService },
    { provide: CATALOGUE_COURS, useValue: catalogue },
    { provide: SESSION_STATE_CACHE, useClass: SessionStateCacheService },
    { provide: CLASSEURS_DE_COURS, useClass: ClasseursSurDisque },
  ];
}

export function remettreLesCompteursAZero(app: INestApplication): void {
  app.get<ThrottlerStorageService>(ThrottlerStorage).storage.clear();
}

export function compilerModuleFormations(
  depots: DepotsFormations,
  catalogue: ICatalogueCours,
): Promise<TestingModule> {
  return ModuleDeTest.createTestingModule({
    imports: [
      ThrottlerModule.forRoot([
        { ttl: FENETRE_THROTTLE_MS, limit: LIMITE_THROTTLE_PAR_DEFAUT },
      ]),
    ],
    controllers: CONTROLEURS_FORMATIONS,
    providers: [
      ...fournisseursFormations(depots, catalogue),
      ...authentificationReelle(),
      { provide: APP_GUARD, useClass: ThrottlerGuard },
    ],
  }).compile();
}

export function simulerSeance(
  depots: ReturnType<typeof createMockDepotsFormations>,
  seance: SessionRecord,
  participant: ParticipantRecord,
): void {
  jest.clearAllMocks();
  depots.sessions.findById.mockResolvedValue(seance);
  depots.participants.findById.mockResolvedValue(participant);
}

export async function monterApplicationFormations(
  depots: DepotsFormations,
  catalogue: ICatalogueCours = CATALOGUE_FORMATIONS_TEST,
  configurer: (app: INestApplication) => void = () => undefined,
): Promise<INestApplication> {
  const moduleRef = await compilerModuleFormations(depots, catalogue);

  const app = moduleRef.createNestApplication();
  enregistrerLesReponsesServies(app);
  configurer(app);
  signerLesIdentitesDeTest(app);
  app.setGlobalPrefix(PREFIXE_API_PAR_DEFAUT);
  appliquerLesTraitementsGlobaux(app);
  await ecouterEnBoucleLocale(app);
  return app;
}

export interface FluxEcoute {
  statut: number;
  evenements: EvenementFlux[];
  ferme: boolean;
  fermer(): void;
}

function suivreLeFlux(reponse: IncomingMessage, flux: FluxEcoute): void {
  const lire = lecteurDeTrames();
  reponse.setEncoding('utf8');
  reponse.on('data', (morceau: string) => {
    flux.evenements.push(...lire(morceau));
  });
  reponse.on('close', () => {
    flux.ferme = true;
  });
}

export function abonnerAuFlux(
  port: number,
  chemin: string,
  entetes: Readonly<Record<string, string>>,
): Promise<FluxEcoute> {
  return new Promise((resoudre, rejeter) => {
    const requete = requeteNode(
      { host: ADRESSE_BOUCLE_LOCALE, port, path: chemin, headers: entetes },
      (reponse) => {
        const flux: FluxEcoute = {
          statut: reponse.statusCode ?? 0,
          evenements: [],
          ferme: false,
          fermer: () => requete.destroy(),
        };
        suivreLeFlux(reponse, flux);
        resoudre(flux);
      },
    );
    requete.on('error', rejeter);
    requete.end();
  });
}

export function fermetureCoteServeur(
  app: INestApplication,
  chemin: string,
): Promise<void> {
  const serveur = serveurHttpDe(app);
  return new Promise((resoudre) => {
    const surRequete = (requete: IncomingMessage): void => {
      if (requete.url !== chemin) {
        return;
      }
      serveur.off('request', surRequete);
      requete.once('close', () => resoudre());
    };
    serveur.on('request', surRequete);
  });
}

export function patienter(delaiMs: number): Promise<void> {
  return new Promise((resoudre) => setTimeout(resoudre, delaiMs));
}

const PAS_ATTENTE_MS = 10;

export async function attendreQue(
  condition: () => boolean,
  delaiMaxMs: number,
): Promise<void> {
  const limite = Date.now() + delaiMaxMs;
  while (!condition() && Date.now() < limite) {
    await patienter(PAS_ATTENTE_MS);
  }
}

export interface BancFormations {
  contexte: ContexteFormations;
  app: INestApplication;
  mailer: jest.Mocked<IFormationMailer>;
  port: number;
  fermer(): Promise<void>;
}

export async function coursDuCatalogue(
  banc: BancFormations,
  slug: string,
  version: number,
): Promise<Cours> {
  const cours = await banc.contexte.catalogue.trouver(slug, version);
  if (cours === null) {
    throw new Error(`Le cours ${slug} v${version} manque au catalogue`);
  }
  return cours;
}

export async function monterBancFormations(
  catalogueDeTest?: ICatalogueCours,
): Promise<BancFormations> {
  const contexte = await ouvrirContexteFormations();
  const mailer = createMockFormationMailer();
  const app = await monterApplicationFormations(
    { ...contexte, mailer },
    catalogueDeTest ?? contexte.catalogue,
  );
  const port = portDe(app);
  return {
    contexte,
    app,
    mailer,
    port,
    async fermer(): Promise<void> {
      await fermerApplication(app);
      await contexte.fermer();
    },
  };
}

export function installerBancFormationsVierge(
  env: EnvFormations,
  apresMontage: (banc: BancFormations) => void | Promise<void>,
): void {
  let banc: BancFormations | undefined;

  installerEnvFormations(env);

  beforeAll(async () => {
    banc = await monterBancFormations();
    await banc.contexte.nettoyer();
    await apresMontage(banc);
  }, DELAI_OUVERTURE_CONTEXTE_MS);

  afterAll(async () => {
    await banc?.fermer();
  });
}

export interface BancDuCours {
  readonly banc: BancFormations;
  readonly client: ClientFormations;
  readonly cours: Cours;
}

export function installerBancDuCours(
  env: EnvFormations,
  cible: { formateurId: string; slug: string; version: number },
  recevoir: (monte: BancDuCours) => void,
): void {
  installerBancFormationsVierge(env, async (banc) => {
    recevoir({
      banc,
      client: clientFormations(banc.app, cible.formateurId),
      cours: await coursDuCatalogue(banc, cible.slug, cible.version),
    });
  });
}

export function clientFormations(
  app: INestApplication,
  formateurId: string,
): ClientFormations {
  const serveur = () => serveurHttpDe(app);
  const chemin = routeFormations;
  const formateur = (
    methode: 'post' | 'patch' | 'get',
    suffixe: string,
  ): Test =>
    request(serveur())
      [methode](chemin(suffixe))
      .set(EN_TETE_IDENTITE, `${formateurId}:teacher`);
  return {
    chemin,
    formateur,
    participant: (suffixe, jeton) =>
      request(serveur()).post(chemin(suffixe)).set(EN_TETE_JETON, jeton),
    anonyme: (suffixe) => request(serveur()).post(chemin(suffixe)),
  };
}

export interface ClientFormations {
  chemin(suffixe: string): string;
  formateur(methode: 'post' | 'patch' | 'get', suffixe: string): Test;
  participant(suffixe: string, jeton: string): Test;
  anonyme(suffixe: string): Test;
}
