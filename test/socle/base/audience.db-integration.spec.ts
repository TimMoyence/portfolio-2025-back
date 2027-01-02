import { randomUUID } from 'node:crypto';
import { AudienceRepositoryTypeORM } from '../../../src/modules/audience/infrastructure/Audience.repository.typeORM';
import { VuesDUnePageEntity } from '../../../src/modules/audience/infrastructure/entities/VuesDUnePage.entity';
import { TotauxDuSiteService } from '../../../src/modules/audience/infrastructure/TotauxDuSite.service';
import { AuditRequestsRepositoryTypeORM } from '../../../src/modules/audit-requests/infrastructure/AuditRequests.repository.typeORM';
import { AuditRequestEntity } from '../../../src/modules/audit-requests/infrastructure/entities/AuditRequest.entity';
import { ContactsRepositoryTypeORM } from '../../../src/modules/contacts/infrastructure/Contacts.repository.typeORM';
import { ContactMessagesEntity } from '../../../src/modules/contacts/infrastructure/entities/ContactMessage.entity';
import { NewsletterRepositoryTypeORM } from '../../../src/modules/newsletter/infrastructure/Newsletter.repository.typeorm';
import { LienDeConfirmationEntity } from '../../../src/modules/newsletter/infrastructure/entities/LienDeConfirmation.entity';
import { NewsletterSubscriberEntity } from '../../../src/modules/newsletter/infrastructure/entities/NewsletterSubscriber.entity';
import { buildAuditRequest } from '../../factories/audits/audit-requests.factory';
import { buildContact } from '../../factories/contacts.factory';
import { buildAbonne } from '../../factories/diffusion/newsletter.factory';
import {
  baseMigreeDeLaSuite,
  colonnesDeLaTable,
  describeDb,
  TOUTES_LES_ENTITES,
  TOUTES_LES_MIGRATIONS,
} from '../../helpers/base/db-integration-datasource';

const MINUIT_A_PARIS = new Date('2027-01-01T23:00:00.000Z');

describeDb.each(['UTC', 'America/New_York'])(
  'AUD · l’audience sur une base migrée, en %s',
  (fuseau) => {
    const base = baseMigreeDeLaSuite(
      [TOUTES_LES_ENTITES],
      [TOUTES_LES_MIGRATIONS],
      fuseau,
    );
    const audience = () =>
      new AudienceRepositoryTypeORM(base().getRepository(VuesDUnePageEntity));

    beforeEach(async () => {
      await base().query(
        'TRUNCATE "vues_par_jour", "contacts", "audit_requests", "newsletter_subscribers" CASCADE',
      );
    });

    it('additionne sur une ligne des vues arrivées au même instant', async () => {
      const vue = { jour: '2027-01-02', page: '/offer', origine: 'google.com' };
      await audience().ajouterUneVue({ ...vue, jour: '2027-01-01' });

      await Promise.all(
        Array.from({ length: 12 }, () => audience().ajouterUneVue(vue)),
      );

      expect(await audience().compteursDepuis('2027-01-02')).toEqual([
        { ...vue, nombre: 12 },
      ]);
    });

    it('ne garde que le jour, la page, l’origine et un nombre', async () => {
      expect(new Set(await colonnesDeLaTable(base(), 'vues_par_jour'))).toEqual(
        new Set(['jour', 'page', 'origine', 'nombre']),
      );
    });

    it('compte depuis un instant les demandes, les messages et les seuls abonnés confirmés', async () => {
      const contacts = new ContactsRepositoryTypeORM(
        base().getRepository(ContactMessagesEntity),
      );
      const demandes = new AuditRequestsRepositoryTypeORM(
        base().getRepository(AuditRequestEntity),
      );
      const abonnes = new NewsletterRepositoryTypeORM(
        base().getRepository(NewsletterSubscriberEntity),
        base().getRepository(LienDeConfirmationEntity),
      );
      for (let rang = 0; rang < 3; rang += 1) {
        await contacts.create(buildContact());
      }
      await demandes.create(buildAuditRequest(), 'empreinte');
      for (const status of ['confirmed', 'pending', 'unsubscribed'] as const) {
        await abonnes.creer(
          buildAbonne({
            status,
            jetonDeDesabonnement: randomUUID(),
            email: `${status}@exemple.fr`,
            boite: `${status}@exemple.fr`,
          }),
        );
      }
      const dater = (table: string, instant: string) =>
        base().query(
          `UPDATE "${table}" SET "created_at" = CAST($1 AS timestamptz)`,
          [instant],
        );
      const totaux = () =>
        new TotauxDuSiteService(demandes, contacts, abonnes).depuis(
          MINUIT_A_PARIS,
        );

      for (const table of [
        'contacts',
        'audit_requests',
        'newsletter_subscribers',
      ]) {
        await dater(table, '2027-01-01T23:30:00.000Z');
      }
      expect(await totaux()).toEqual({
        diagnostics: 1,
        messages: 3,
        inscriptions: 1,
      });

      for (const table of [
        'contacts',
        'audit_requests',
        'newsletter_subscribers',
      ]) {
        await dater(table, '2027-01-01T22:59:59.000Z');
      }
      expect(await totaux()).toEqual({
        diagnostics: 0,
        messages: 0,
        inscriptions: 0,
      });
    });
  },
);
