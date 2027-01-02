import { APP_GUARD } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';
import request from 'supertest';
import {
  EVENEMENT_LIGNE,
  fluxDeJournal,
  type LigneEcrite,
} from '../../../../test/helpers/depot/flux-de-journal';
import { authentificationTemoin } from '../../../../test/helpers/http/acces/authentification-temoin';
import {
  applicationDeLaSuite,
  derriereUnProxy,
  ouvrirApplication,
  serveurHttpDe,
} from '../../../../test/helpers/http/nest-test-app';
import { CibleInjoignableError } from '../../../common/domain/errors/CibleInjoignableError';
import { optionsJournalHttp } from '../../../config/journal-http';
import { ConstaterUnSiteUseCase } from '../application/ConstaterUnSite.useCase';
import type { MesuresDePage } from '../domain/constat/constat';
import { VISITE_DE_PAGE } from '../domain/constat/IVisiteDePage.port';
import { SelfAuditGuard } from '../domain/demande/SelfAuditGuard';
import { AUDIT_SELF_GUARD } from '../domain/token';
import { ConstatController } from './Constat.controller';

const MESURES: MesuresDePage = {
  https: true,
  titre: 'Titre confidentiel de la page visitée',
  telephone: false,
  mobile: true,
  description: true,
  titrePrincipal: true,
  reponseMs: 420,
};

describe('CST-3 · la route publique du constat', () => {
  const visiter = jest.fn<Promise<MesuresDePage>, [URL]>();
  const journal = fluxDeJournal();
  const lignes: string[] = [];
  journal.on(EVENEMENT_LIGNE, ({ brute }: LigneEcrite) => lignes.push(brute));
  let visiteur = 0;

  const app = applicationDeLaSuite(async () =>
    ouvrirApplication(
      await Test.createTestingModule({
        imports: [
          ThrottlerModule.forRoot([{ ttl: 60_000, limit: 30 }]),
          LoggerModule.forRoot({
            pinoHttp: [optionsJournalHttp({ NODE_ENV: 'production' }), journal],
          }),
        ],
        controllers: [ConstatController],
        providers: [
          { provide: APP_GUARD, useClass: ThrottlerGuard },
          ...authentificationTemoin({}),
          ConstaterUnSiteUseCase,
          { provide: VISITE_DE_PAGE, useValue: { visiter } },
          {
            provide: AUDIT_SELF_GUARD,
            useValue: new SelfAuditGuard(['asilidesign.fr']),
          },
        ],
      }).compile(),
      derriereUnProxy,
    ),
  );

  beforeEach(() => {
    visiteur += 1;
    lignes.length = 0;
    visiter.mockReset().mockResolvedValue(MESURES);
  });

  const demander = (corps: object) =>
    request(serveurHttpDe(app()))
      .post('/audits/constat')
      .set('X-Forwarded-For', `203.0.113.${visiteur}`)
      .send(corps);

  it('rend trois points, sans rien du contenu de la page ni l’adresse au journal', async () => {
    const reponse = await demander({
      adresse: '  BOULANGERIE-EXEMPLE.FR  ',
    }).expect(200);

    expect(reponse.body).toEqual({
      nom: 'boulangerie-exemple.fr',
      constats: [
        { point: 'telephone', verdict: 'defaut' },
        { point: 'vitesse', verdict: 'a_garder', millisecondes: 420 },
        { point: 'https', verdict: 'a_garder' },
      ],
    });
    expect(visiter.mock.calls.map(([adresse]) => adresse.href)).toEqual([
      'https://boulangerie-exemple.fr/',
    ]);
    expect(lignes.join('')).toContain('/audits/constat');
    expect(lignes.join('').toLowerCase()).not.toContain('boulangerie');
  });

  it('sert le nom lisible du site, sans www, ni port, ni xn--', async () => {
    const reponse = await demander({
      adresse: 'https://www.xn--caf-exemple-dbb.fr:8080/contact',
    }).expect(200);

    expect(reponse.body).toHaveProperty('nom', 'café-exemple.fr');
  });

  it('accepte dix demandes dans l’heure, refusées comprises, puis fait attendre avant même de lire la saisie', async () => {
    await demander({ adresse: '' }).expect(400);
    for (let rang = 2; rang <= 10; rang += 1) {
      await demander({ adresse: 'boulangerie-exemple.fr' }).expect(200);
    }

    const refus = await demander({ adresse: '' }).expect(429);

    expect(Number(refus.headers['retry-after'])).toBeGreaterThan(3000);
    expect(visiter).toHaveBeenCalledTimes(9);
  });

  it.each([
    [{}],
    [{ adresse: '' }],
    [{ adresse: '   ' }],
    [{ adresse: null }],
    [{ adresse: 42 }],
    [{ adresse: ['boulangerie-exemple.fr'] }],
    [{ adresse: 'localhost' }],
    [{ adresse: 'boulangerie' }],
    [{ adresse: 'jean@boulangerie-exemple.fr' }],
    [{ adresse: 'boulangerie exemple.fr' }],
    [{ adresse: 'ftp:' + '//exemple.fr' }],
    [{ adresse: `exemple.fr/${'a'.repeat(190)}` }],
  ])('refuse %j en 400 sans visite', async (corps) => {
    await demander(corps).expect(400);

    expect(visiter).not.toHaveBeenCalled();
  });

  it('lit une adresse de 200 caractères', async () => {
    await demander({ adresse: `exemple.fr/${'a'.repeat(189)}` }).expect(200);

    expect(visiter).toHaveBeenCalledTimes(1);
  });

  it('donne le code « site_de_tim » pour asilidesign.fr', async () => {
    const reponse = await demander({ adresse: 'asilidesign.fr' }).expect(400);

    expect(reponse.body).toMatchObject({ code: 'site_de_tim' });
  });

  it('donne le code « injoignable » en 422, sans l’adresse', async () => {
    visiter.mockRejectedValue(new CibleInjoignableError());

    const reponse = await demander({
      adresse: 'boulangerie-exemple.fr',
    }).expect(422);

    expect(reponse.body).toMatchObject({ code: 'injoignable' });
    expect(reponse.text).not.toContain('boulangerie');
  });
});
