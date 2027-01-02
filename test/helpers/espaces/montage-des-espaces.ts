import {
  DEFAULT_AUDIT_ENV,
  envoiSmtpSimule,
  moduleSmtpSimule,
  setSmtpEnv,
} from '../../factories/mailer.factory';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { prefixerLesRoutes } from '../../../src/common/interfaces/http/prefixer-les-routes';
import { cheminDeLApi } from '../../../src/config/prefixe-api';
import { ESPACES_REPOSITORY } from '../../../src/modules/espaces/domain/ports';
import { ContactsModule } from '../../../src/modules/contacts/Contacts.module';
import { CONTACTS_REPOSITORY } from '../../../src/modules/contacts/domain/token';
import { ContactMessagesEntity } from '../../../src/modules/contacts/infrastructure/entities/ContactMessage.entity';
import { EspacesModule } from '../../../src/modules/espaces/Espaces.module';
import { EffacementDesEspacesClos } from '../../../src/modules/espaces/infrastructure/EffacementDesEspacesClos.service';
import { EntreeDEspaceEntity } from '../../../src/modules/espaces/infrastructure/entities/EntreeDEspace.entity';
import { EspaceEntity } from '../../../src/modules/espaces/infrastructure/entities/Espace.entity';
import type {
  CarnetResponseDto,
  EspaceOuvertResponseDto,
  EspaceResponseDto,
} from '../../../src/modules/espaces/interfaces/dto/espace.response.dto';
import { createMockContactsRepo } from '../../factories/contacts.factory';
import { journalDeProduction } from '../depot/journal-de-production';
import { authentificationTemoin } from '../http/acces/authentification-temoin';
import {
  applicationDeLaSuite,
  ouvrirApplication,
  serveurHttpDe,
} from '../http/nest-test-app';
import {
  figerLaDate,
  JETON_ADMIN,
  JETON_MEMBRE,
  JETONS_REFUSES,
} from '../prospection/montage-de-la-prospection';
import { EspacesEnMemoire } from './espaces-en-memoire';

jest.mock('../../../src/common/infrastructure/mail/smtp-transporter.util', () =>
  moduleSmtpSimule(),
);

export const BOULANGERIE = 'Boulangerie Exemple';
export const MAQUETTE = { lien: 'https://exemple.fr/maquette' };
export const DECISION = {
  question: 'Photo ou dessin ?',
  recommandation: 'La photo.',
};
export const BILAN = { texte: 'Le site est en ligne.' };

const MESSAGE = {
  email: 'jean@example.com',
  firstName: 'Jean',
  lastName: 'Dupont',
  subject: 'Demande de site',
  message: 'Bonjour, je souhaite un site.',
  role: 'Gérant',
  terms: true,
};

type Methode = 'get' | 'post' | 'patch' | 'delete';
type Sorte = 'maquettes' | 'decisions' | 'bilans';

export interface EspaceOuvert {
  readonly id: string;
  readonly lien: string;
  readonly jeton: string;
}

export const jetonDuLien = (lien: string): string => lien.split('#')[1] ?? '';

export const le = (jour: string): void => figerLaDate(`${jour}T10:00:00+01:00`);

export function monterLesEspaces() {
  const depot = new EspacesEnMemoire();
  const contacts = createMockContactsRepo();
  const journal = journalDeProduction();
  const { lignes } = journal;
  let restaurerEnv: () => void = () => undefined;

  const app = applicationDeLaSuite(async () => {
    restaurerEnv = setSmtpEnv(DEFAULT_AUDIT_ENV);
    return ouvrirApplication(
      await Test.createTestingModule({
        imports: [journal.module(), EspacesModule, ContactsModule],
        providers: [
          ...authentificationTemoin({
            [JETON_ADMIN]: { id: JETON_ADMIN, roles: ['admin'] },
            [JETON_MEMBRE]: { id: JETON_MEMBRE, roles: [] },
          }),
        ],
      })
        .overrideProvider(getRepositoryToken(EspaceEntity))
        .useValue({})
        .overrideProvider(getRepositoryToken(EntreeDEspaceEntity))
        .useValue({})
        .overrideProvider(ESPACES_REPOSITORY)
        .useValue(depot)
        .overrideProvider(getRepositoryToken(ContactMessagesEntity))
        .useValue({})
        .overrideProvider(CONTACTS_REPOSITORY)
        .useValue(contacts)
        .compile(),
      prefixerLesRoutes,
    );
  });

  beforeEach(() => {
    depot.gardes = [];
    contacts.create.mockReset().mockResolvedValue({ message: 'Contact cree' });
    lignes.length = 0;
    envoiSmtpSimule.mockReset().mockResolvedValue({ messageId: 'temoin' });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  afterAll(() => restaurerEnv());

  const enAdmin = (
    methode: Methode,
    chemin: string,
    corps?: object,
    jeton: string | null = JETON_ADMIN,
  ): request.Test => {
    const demande = request(serveurHttpDe(app()))
      [methode](`${cheminDeLApi('espaces/admin')}${chemin}`)
      .send(corps);
    return jeton === null
      ? demande
      : demande.set('Authorization', `Bearer ${jeton}`);
  };

  const enClient = (chemin: string, corps?: object): request.Test =>
    request(serveurHttpDe(app()))
      .post(cheminDeLApi(`espaces/${chemin}`))
      .send(corps);

  const ouvrir = async (
    client = BOULANGERIE,
    miseEnLigneLe?: string,
  ): Promise<EspaceOuvert> => {
    const reponse = await enAdmin('post', '', { client, miseEnLigneLe });
    expect(reponse.status).toBe(201);
    const { id, lien } = reponse.body as EspaceOuvertResponseDto;
    return { id, lien, jeton: jetonDuLien(lien) };
  };

  const ajouter = async (
    id: string,
    sorte: Sorte,
    corps: object,
  ): Promise<string> => {
    const reponse = await enAdmin('post', `/${id}/${sorte}`, corps);
    expect(reponse.status).toBe(201);
    const dernieres = await depot.entreesDe(id);
    expect(dernieres).not.toEqual([]);
    return dernieres[0].id;
  };

  return {
    depot,
    messagesGardes: () =>
      contacts.create.mock.calls.map(([contact]) => contact),
    lignes,
    effacement: () => app().get(EffacementDesEspacesClos),
    enAdmin,
    enClient,
    ouvrir,
    ajouter,
    ecrire: (corps: object) =>
      request(serveurHttpDe(app()))
        .post(cheminDeLApi('contacts'))
        .send({ ...MESSAGE, ...corps }),
    lire: (jeton: unknown) => enClient('carnet', { jeton }),
    valider: (jeton: unknown, entreeId: string) =>
      enClient(`decisions/${entreeId}/validation`, { jeton }),
    carnet: async (jeton: string): Promise<CarnetResponseDto> => {
      const reponse = await enClient('carnet', { jeton });
      expect(reponse.status).toBe(200);
      return reponse.body as CarnetResponseDto;
    },
    clore: async (id: string): Promise<EspaceResponseDto> =>
      (await enAdmin('post', `/${id}/cloture`)).body as EspaceResponseDto,
    rouvrir: async (id: string): Promise<EspaceResponseDto> =>
      (await enAdmin('post', `/${id}/reouverture`)).body as EspaceResponseDto,
  };
}

type GesteAdmin = readonly [Methode, string, object?];

export function refuseLesAutresComptes(
  montage: ReturnType<typeof monterLesEspaces>,
  gestesSur: (id: string) => readonly GesteAdmin[] | Promise<GesteAdmin[]>,
): void {
  it.each(JETONS_REFUSES)('le compte %s reçoit %s', async (compte, attendu) => {
    const { id } = await montage.ouvrir();
    const gestes = await gestesSur(id);
    const avant = structuredClone(montage.depot.gardes);

    for (const [methode, chemin, corps] of gestes) {
      const { status } = await montage.enAdmin(methode, chemin, corps, compte);
      expect(status).toBe(attendu);
    }
    expect(montage.depot.gardes).toEqual(avant);
  });
}
