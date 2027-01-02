import type {
  AbonnesConfirmes,
  DemandesRecues,
  ITotauxDuSite,
  MessagesRecus,
  TotauxDuSite,
} from '../domain/ports';

export class TotauxDuSiteService implements ITotauxDuSite {
  constructor(
    private readonly demandes: DemandesRecues,
    private readonly messages: MessagesRecus,
    private readonly abonnes: AbonnesConfirmes,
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
