import { Inject, Injectable } from '@nestjs/common';
import type { IAuditRequestsRepository } from '../../audit-requests/domain/demande/IAuditRequests.repository';
import { AUDIT_REQUESTS_REPOSITORY } from '../../audit-requests/domain/token';
import type { IContactsRepository } from '../../contacts/domain/IContacts.repository';
import { CONTACTS_REPOSITORY } from '../../contacts/domain/token';
import type { INewsletterRepository } from '../../newsletter/domain/INewsletterRepository';
import { NEWSLETTER_REPOSITORY } from '../../newsletter/domain/token';
import type { ITotauxDuSite, TotauxDuSite } from '../domain/ports';

@Injectable()
export class TotauxDuSiteService implements ITotauxDuSite {
  constructor(
    @Inject(AUDIT_REQUESTS_REPOSITORY)
    private readonly demandes: Pick<IAuditRequestsRepository, 'recuesDepuis'>,
    @Inject(CONTACTS_REPOSITORY)
    private readonly messages: Pick<IContactsRepository, 'recusDepuis'>,
    @Inject(NEWSLETTER_REPOSITORY)
    private readonly abonnes: Pick<INewsletterRepository, 'confirmesDepuis'>,
  ) {}

  async depuis(instant: Date): Promise<TotauxDuSite> {
    const [diagnostics, messages, inscriptions] = await Promise.all([
      this.demandes.recuesDepuis(instant),
      this.messages.recusDepuis(instant),
      this.abonnes.confirmesDepuis(instant),
    ]);
    return { diagnostics, messages, inscriptions };
  }
}
