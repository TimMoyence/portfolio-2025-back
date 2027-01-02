import { Inject, Injectable } from '@nestjs/common';
import { CibleInjoignableError } from '../../../../../../common/domain/errors/CibleInjoignableError';
import { withHardTimeout } from '../../../../../../common/infrastructure/llm/llm-execution.guardrails';
import type { MesuresDePage } from '../../../../domain/constat/constat';
import type { IVisiteDePage } from '../../../../domain/constat/IVisiteDePage.port';
import { SelfAuditGuard } from '../../../../domain/demande/SelfAuditGuard';
import { AUDIT_SELF_GUARD } from '../../../../domain/token';
import { chargerHtml } from '../../shared/page/charger-html';
import {
  SafeFetchService,
  type SafeFetchResult,
} from '../securite/safe-fetch.service';
import { mesuresDuConstat } from './mesures-du-constat';

const DUREE_TOTALE_MS = 8000;
const POIDS_MAX_OCTETS = 5_000_000;
const TYPE_HTML = /^(?:text\/html|application\/xhtml\+xml)\b/i;

@Injectable()
export class VisiteDePageService implements IVisiteDePage {
  constructor(
    private readonly safeFetch: SafeFetchService,
    @Inject(AUDIT_SELF_GUARD) private readonly selfGuard: SelfAuditGuard,
  ) {}

  async visiter(adresse: URL): Promise<MesuresDePage> {
    try {
      return await withHardTimeout(
        'Constat',
        DUREE_TOTALE_MS,
        async (signal) => {
          const page = await this.lire(adresse, signal);
          return mesuresDuConstat(
            await chargerHtml(page.body ?? '', signal),
            page,
          );
        },
      );
    } catch {
      throw new CibleInjoignableError();
    }
  }

  private async lire(
    adresse: URL,
    signal: AbortSignal,
  ): Promise<SafeFetchResult> {
    try {
      return await this.lireEn('https:', adresse, signal);
    } catch {
      return this.lireEn('http:', adresse, signal);
    }
  }

  private async lireEn(
    protocole: 'https:' | 'http:',
    adresse: URL,
    signal: AbortSignal,
  ): Promise<SafeFetchResult> {
    const cible = new URL(adresse);
    cible.protocol = protocole;
    cible.port = '';
    const page = await this.safeFetch.visiter(cible.href, {
      poidsMax: POIDS_MAX_OCTETS,
      signal,
      verifierLeSaut: ({ href }) => this.selfGuard.ensureNotSelf(href),
    });
    const reussie = page.statusCode >= 200 && page.statusCode < 300;
    if (!reussie || !TYPE_HTML.test(page.headers['content-type'] ?? '')) {
      throw new CibleInjoignableError();
    }
    return page;
  }
}
