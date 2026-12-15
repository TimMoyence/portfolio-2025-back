import {
  DEFAULT_AUDIT_ENV,
  envoiSmtpSimule,
  type MailEnvoye,
  moduleSmtpSimule,
  setSmtpEnv,
} from '../../factories/mailer.factory';
import type { INestApplication } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import request from 'supertest';
import { ouvrirAuxOrigines } from '../../../src/common/interfaces/http/cors';
import { prefixerLesRoutes } from '../../../src/common/interfaces/http/prefixer-les-routes';
import { PREFIXE_API_PAR_DEFAUT } from '../../../src/config/prefixe-api';
import type {
  Evenement,
  MessageDuProspect,
} from '../../../src/modules/prospection/domain/evenements';
import {
  type ILocalisateur,
  type IProspectionRepository,
  LOCALISATEUR,
  NOTIFICATEUR_DE_PROSPECTION,
  PROSPECTION_REPOSITORY,
} from '../../../src/modules/prospection/domain/ports';
import type {
  FicheDePublication,
  Prospect,
} from '../../../src/modules/prospection/domain/Prospect';
import { ProspectionMailer } from '../../../src/modules/prospection/infrastructure/ProspectionMailer.service';
import {
  CONTROLEURS_DE_LA_PROSPECTION,
  SERVICES_DE_LA_PROSPECTION,
} from '../../../src/modules/prospection/Prospection.module';
import { authentificationTemoin } from '../http/acces/authentification-temoin';
import {
  fermerApplication,
  ouvrirApplication,
  preparerChaqueRequete,
  serveurHttpDe,
} from '../http/nest-test-app';

jest.mock('../../../src/common/infrastructure/mail/smtp-transporter.util', () =>
  moduleSmtpSimule(),
);

export const ipv4 = (...octets: readonly number[]): string => octets.join('.');

export const IP_DE_MIOS = ipv4(90, 120, 4, 7);
export const EN_TETE_IP = 'x-ip-temoin';
export const JETON_ADMIN = 'jeton-admin';
export const JETON_MEMBRE = 'jeton-membre';
export const ROUTE_ADMIN = `/${PREFIXE_API_PAR_DEFAUT}/prospection/admin`;
export const DESTINATAIRE = DEFAULT_AUDIT_ENV.CONTACT_NOTIFICATION_TO;
export const LETTRE_POSTEE_LE = new Date('2026-12-01T09:00:00.000Z');

export const UA_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

export const JARDINERIE: FicheDePublication = {
  siren: '479342875',
  nom: "Jardinerie Val de l'Eyre",
  slug: 'jardinerie-val-de-l-eyre',
  urlPage: 'https://timmoyence.github.io/jardinerie-val-de-l-eyre/',
};

export const AUTRE_PROSPECT: FicheDePublication = {
  siren: '528095664',
  nom: 'Boucherie À la Bonne Adresse',
  slug: 'boucherie-a-la-bonne-adresse',
  urlPage: 'https://timmoyence.github.io/boucherie-a-la-bonne-adresse/',
};

export const LOCALISATEUR_TEMOIN: ILocalisateur = {
  villeDe: (ip) => (ip === IP_DE_MIOS ? 'Mios' : 'inconnue'),
};

export class DepotDeProspectionEnMemoire implements IProspectionRepository {
  prospects: Prospect[] = [];
  evenements: Evenement[] = [];
  messages: MessageDuProspect[] = [];

  vider(): void {
    this.prospects = [];
    this.evenements = [];
    this.messages = [];
  }

  parCode(code: string): Promise<Prospect | null> {
    return Promise.resolve(this.prospects.find((p) => p.code === code) ?? null);
  }

  parSiren(siren: string): Promise<Prospect | null> {
    return Promise.resolve(
      this.prospects.find((p) => p.siren === siren) ?? null,
    );
  }

  parSlug(slug: string): Promise<Prospect | null> {
    return Promise.resolve(this.prospects.find((p) => p.slug === slug) ?? null);
  }

  codeLibre(code: string): Promise<boolean> {
    return Promise.resolve(!this.prospects.some((p) => p.code === code));
  }

  creer(fiche: FicheDePublication, code: string): Promise<Prospect> {
    const prospect: Prospect = {
      ...fiche,
      id: `prospect-${this.prospects.length + 1}`,
      code,
      envoyeA: null,
    };
    this.prospects.push(prospect);
    return Promise.resolve(prospect);
  }

  mettreAJour(fiche: FicheDePublication): Promise<Prospect> {
    return this.remplacer(fiche.siren, {
      nom: fiche.nom,
      slug: fiche.slug,
      urlPage: fiche.urlPage,
    });
  }

  async marquerEnvoye(siren: string, instant: Date): Promise<Date> {
    const retenu = (await this.parSiren(siren))?.envoyeA ?? instant;
    await this.remplacer(siren, { envoyeA: retenu });
    return retenu;
  }

  tous(): Promise<Prospect[]> {
    return Promise.resolve([...this.prospects]);
  }

  ajouterEvenement(evenement: Evenement): Promise<void> {
    this.evenements.push(evenement);
    return Promise.resolve();
  }

  evenementsDe(prospectId: string): Promise<Evenement[]> {
    return Promise.resolve(
      this.evenements.filter((e) => e.prospectId === prospectId),
    );
  }

  ajouterMessage(message: MessageDuProspect): Promise<void> {
    this.messages.push(message);
    return Promise.resolve();
  }

  private remplacer(
    siren: string,
    champs: Partial<Prospect>,
  ): Promise<Prospect> {
    const index = this.prospects.findIndex((p) => p.siren === siren);
    const prospect = { ...this.prospects[index], ...champs };
    this.prospects[index] = prospect;
    return Promise.resolve(prospect);
  }
}

const COMPTES_PAR_JETON = {
  [JETON_ADMIN]: { id: JETON_ADMIN, roles: ['admin'] },
  [JETON_MEMBRE]: { id: JETON_MEMBRE, roles: [] },
};

export function mailsEnvoyes(): MailEnvoye[] {
  return envoiSmtpSimule.mock.calls.map(([mail]) => mail as MailEnvoye);
}

export function sujetsEnvoyes(): string[] {
  return mailsEnvoyes().map((mail) => mail.subject);
}

export function figerLaDate(instant: Date | string): void {
  jest.useFakeTimers({
    now: new Date(instant).getTime(),
    doNotFake: [
      'nextTick',
      'setImmediate',
      'clearImmediate',
      'setTimeout',
      'clearTimeout',
      'setInterval',
      'clearInterval',
      'queueMicrotask',
      'hrtime',
      'performance',
    ],
  });
}

export interface Visiteur {
  readonly ua?: string;
  readonly ip?: string;
}

export interface MontageDeLaProspection {
  readonly depot: DepotDeProspectionEnMemoire;
  app(): INestApplication;
  requete(): ReturnType<typeof request>;
  publier(fiche?: FicheDePublication, code?: string): Promise<Prospect>;
  envoyer(fiche?: FicheDePublication, code?: string): Promise<void>;
  passer(chemin?: string, visiteur?: Visiteur): request.Test;
  signaler(code: string, corps: object, visiteur?: Visiteur): request.Test;
  ecrire(code: string, corps: object, visiteur?: Visiteur): request.Test;
  enAdmin(
    methode: 'get' | 'post',
    chemin: string,
    jeton?: string | null,
  ): request.Test;
}

export const SAISIE_HUMAINE = { formFillDurationMs: 5000 } as const;

export async function statutDe(test: request.Test): Promise<number> {
  return (await test).status;
}

function commeVisiteur(test: request.Test, visiteur: Visiteur): request.Test {
  const avecUa = test.set('User-Agent', visiteur.ua ?? UA_IPHONE);
  return visiteur.ip === undefined
    ? avecUa
    : avecUa.set(EN_TETE_IP, visiteur.ip);
}

export const JETONS_REFUSES = [
  [null, 401],
  [JETON_MEMBRE, 403],
] as const;

export function monterLaProspection(
  options: {
    readonly origines?: readonly string[];
    readonly depart?: 'publie' | 'envoye';
  } = {},
): MontageDeLaProspection {
  const depot = new DepotDeProspectionEnMemoire();
  let app: INestApplication | undefined;
  let restaurerEnv: () => void = () => undefined;
  let adresses = 0;

  beforeAll(async () => {
    restaurerEnv = setSmtpEnv(DEFAULT_AUDIT_ENV);
    const moduleRef = await Test.createTestingModule({
      imports: [ThrottlerModule.forRoot([{ ttl: 60000, limit: 1000 }])],
      controllers: CONTROLEURS_DE_LA_PROSPECTION,
      providers: [
        ...SERVICES_DE_LA_PROSPECTION,
        { provide: PROSPECTION_REPOSITORY, useValue: depot },
        { provide: NOTIFICATEUR_DE_PROSPECTION, useClass: ProspectionMailer },
        { provide: LOCALISATEUR, useValue: LOCALISATEUR_TEMOIN },
        { provide: APP_GUARD, useClass: ThrottlerGuard },
        ...authentificationTemoin(COMPTES_PAR_JETON),
      ],
    }).compile();
    app = await ouvrirApplication(moduleRef, (application) => {
      preparerChaqueRequete(application, (req) => {
        adresses += 1;
        const fixee = req.headers[EN_TETE_IP];
        Object.defineProperty(req.socket, 'remoteAddress', {
          value:
            typeof fixee === 'string'
              ? fixee
              : `2001:db8::${adresses.toString(16)}`,
          configurable: true,
        });
      });
      if (options.origines) ouvrirAuxOrigines(application, options.origines);
      prefixerLesRoutes(application);
    });
  });

  beforeEach(async () => {
    depot.vider();
    envoiSmtpSimule.mockClear();
    if (options.depart !== undefined) {
      await depot.creer(JARDINERIE, 'jve7');
    }
    if (options.depart === 'envoye') {
      await depot.marquerEnvoye(JARDINERIE.siren, LETTRE_POSTEE_LE);
    }
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  afterAll(async () => {
    restaurerEnv();
    if (app) await fermerApplication(app);
  });

  const appli = (): INestApplication => {
    if (!app) throw new Error('Application de test non montée');
    return app;
  };

  const requete = () => request(serveurHttpDe(appli()));

  return {
    depot,
    app: appli,
    requete,
    publier: (fiche = JARDINERIE, code = 'jve7') => depot.creer(fiche, code),
    envoyer: async (fiche = JARDINERIE, code = 'jve7') => {
      await depot.creer(fiche, code);
      await depot.marquerEnvoye(fiche.siren, LETTRE_POSTEE_LE);
    },
    passer: (chemin = '/p/jve7', visiteur = {}) =>
      commeVisiteur(requete().get(chemin), visiteur),
    signaler: (code, corps, visiteur = {}) =>
      commeVisiteur(requete().post(`/p/${code}/v`).send(corps), visiteur),
    ecrire: (code, corps, visiteur = {}) =>
      commeVisiteur(
        requete()
          .post(`/p/${code}/message`)
          .send({ ...SAISIE_HUMAINE, ...corps }),
        visiteur,
      ),
    enAdmin: (methode, chemin, jeton = JETON_ADMIN) => {
      const test = requete()[methode](`${ROUTE_ADMIN}${chemin}`);
      return jeton === null
        ? test
        : test.set('Authorization', `Bearer ${jeton}`);
    },
  };
}
