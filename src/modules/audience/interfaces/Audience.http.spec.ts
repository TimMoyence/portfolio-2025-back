import { Test } from '@nestjs/testing';
import { LoggerModule } from 'nestjs-pino';
import request from 'supertest';
import { AudienceEnMemoire } from '../../../../test/helpers/audience/audience-en-memoire';
import {
  EVENEMENT_LIGNE,
  fluxDeJournal,
  type LigneEcrite,
} from '../../../../test/helpers/depot/flux-de-journal';
import { authentificationTemoin } from '../../../../test/helpers/http/acces/authentification-temoin';
import {
  applicationDeLaSuite,
  ouvrirApplication,
  serveurHttpDe,
} from '../../../../test/helpers/http/nest-test-app';
import { UA_IPHONE } from '../../../../test/helpers/prospection/montage-de-la-prospection';
import { prefixerLesRoutes } from '../../../common/interfaces/http/prefixer-les-routes';
import { optionsJournalHttp } from '../../../config/journal-http';
import { cheminDeLApi } from '../../../config/prefixe-api';
import { CompterUneVueUseCase } from '../application/CompterUneVue.useCase';
import { LireLAudienceUseCase } from '../application/LireLAudience.useCase';
import {
  AUDIENCE_REPOSITORY,
  PAGES_DU_SITE,
  TOTAUX_DU_SITE,
} from '../domain/ports';
import { AudienceController } from './Audience.controller';

const GOOGLEBOT =
  'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
const GPTBOT =
  'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)';
const AHREFS =
  'Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)';

describe('AUD-2 · rien de ce qui est enregistré ne désigne un visiteur', () => {
  const audience = new AudienceEnMemoire();
  const journal = fluxDeJournal();
  const lignes: string[] = [];
  journal.on(EVENEMENT_LIGNE, ({ brute }: LigneEcrite) => lignes.push(brute));

  const app = applicationDeLaSuite(async () =>
    ouvrirApplication(
      await Test.createTestingModule({
        imports: [
          LoggerModule.forRoot({
            pinoHttp: [optionsJournalHttp({ NODE_ENV: 'production' }), journal],
          }),
        ],
        controllers: [AudienceController],
        providers: [
          CompterUneVueUseCase,
          LireLAudienceUseCase,
          { provide: AUDIENCE_REPOSITORY, useValue: audience },
          {
            provide: PAGES_DU_SITE,
            useValue: { contient: () => Promise.resolve(true) },
          },
          {
            provide: TOTAUX_DU_SITE,
            useValue: {
              depuis: () =>
                Promise.resolve({
                  diagnostics: 0,
                  messages: 0,
                  inscriptions: 0,
                }),
            },
          },
          ...authentificationTemoin({
            admin: { id: 'admin', roles: ['admin'] },
            formateur: { id: 'formateur', roles: ['teacher'] },
          }),
        ],
      }).compile(),
      prefixerLesRoutes,
    ),
  );

  beforeEach(() => {
    audience.compteurs = [];
    lignes.length = 0;
  });

  const voir = (corps: object, userAgent: string = UA_IPHONE) =>
    request(serveurHttpDe(app()))
      .post(cheminDeLApi('audience/vues'))
      .set('User-Agent', userAgent)
      .set('Cookie', 'visiteur=42')
      .send(corps);

  const lire = (jours: string, jeton?: string) => {
    const demande = request(serveurHttpDe(app())).get(
      cheminDeLApi(`audience${jours}`),
    );
    return jeton === undefined
      ? demande
      : demande.set('Authorization', `Bearer ${jeton}`);
  };

  it('ne garde que le jour, la page, l’origine et un nombre, sans corps ni cookie en réponse', async () => {
    const reponse = await voir({
      page: '/fr/offer',
      origine: 'https://google.com/search?q=secret',
    }).expect(204);

    expect(reponse.text).toBe('');
    expect(reponse.headers['set-cookie']).toBeUndefined();
    expect(audience.compteurs).toEqual([
      {
        jour: expect.stringMatching(/^\d{4}-\d\d-\d\d$/) as string,
        page: '/offer',
        origine: 'google.com',
        nombre: 1,
      },
    ]);
  });

  it('n’écrit pas la vue dans le journal HTTP, qui garde les autres requêtes', async () => {
    await voir({ page: '/fr/offer' }).expect(204);
    await lire('?jours=7').expect(401);

    expect(lignes.join('')).not.toContain('audience/vues');
    expect(lignes.join('')).toContain('audience?jours=7');
  });

  it.each(['/vues/', '/vues?x=1', '/VUES'])(
    'n’écrit pas non plus la vue envoyée à « audience%s »',
    async (chemin) => {
      await request(serveurHttpDe(app()))
        .post(`${cheminDeLApi('audience')}${chemin}`)
        .set('User-Agent', UA_IPHONE)
        .send({ page: '/fr/offer' })
        .expect(204);

      expect(lignes).toEqual([]);
    },
  );

  it.each([GOOGLEBOT, GPTBOT, AHREFS, ''])(
    'répond 204 sans rien ajouter à « %s »',
    async (userAgent) => {
      await voir({ page: '/fr/offer' }, userAgent).expect(204);
      await voir({ page: '/fr/contact' }).expect(204);

      expect(audience.compteurs.map(({ page }) => page)).toEqual(['/contact']);
    },
  );

  it.each([{}, { page: 3 }, { page: '' }, { page: ['/fr'] }])(
    'refuse %j en 400',
    async (corps) => {
      await voir(corps).expect(400);
      expect(audience.compteurs).toEqual([]);
    },
  );

  it.each(['?jours=14', '', '?jours=7&jours=30'])(
    'refuse le bilan « %s » en disant les périodes possibles',
    async (jours) => {
      const reponse = await lire(jours, 'admin').expect(400);

      expect(reponse.body).toMatchObject({
        detail: 'La période vaut 7, 30 ou 90 jours.',
      });
    },
  );

  it('réserve le bilan au rôle admin', async () => {
    await lire('?jours=7').expect(401);
    await lire('?jours=7', 'formateur').expect(403);

    const { body } = await lire('?jours=7', 'admin').expect(200);
    expect(body).toMatchObject({ periode: 7, vues: 0 });
  });
});
