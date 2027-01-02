import { Injectable } from '@nestjs/common';
import { SafeFetchResult } from '../securite/safe-fetch.service';
import { chargerHtml } from '../../shared/page/charger-html';
import {
  lireReponseTechnique,
  lireSignauxDePage,
  type ReponseTechnique,
  type SignauxDePage,
} from '../../shared/page/html-signals.util';

export type HomepageAuditSnapshot = ReponseTechnique & SignauxDePage;

@Injectable()
export class HomepageAnalyzerService {
  async analyze(fetchResult: SafeFetchResult): Promise<HomepageAuditSnapshot> {
    const html = fetchResult.body ?? '';
    return {
      ...lireReponseTechnique(fetchResult),
      ...lireSignauxDePage(await chargerHtml(html), html, fetchResult.finalUrl),
    };
  }
}
