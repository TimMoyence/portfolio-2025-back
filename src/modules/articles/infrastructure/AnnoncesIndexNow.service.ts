import { Injectable } from '@nestjs/common';
import { estEnProduction } from '../../../config/environnement/env-readers.util';
import { urlDuSite } from '../../../config/urls-publiques';
import type { AnnoncesDIndexation } from '../application/indexation/annonces-d-indexation';

const ADRESSE_INDEXNOW = 'https://api.indexnow.org/indexnow';
const CLE_INDEXNOW = 'c64276714c15e4989fdcc24675e230f9';
const DELAI_DE_REPONSE_MS = 5000;

@Injectable()
export class AnnoncesIndexNowService implements AnnoncesDIndexation {
  async annoncer(pages: readonly string[]): Promise<void> {
    if (!estEnProduction()) return;
    const site = urlDuSite();
    const reponse = await fetch(ADRESSE_INDEXNOW, {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: new URL(site).host,
        key: CLE_INDEXNOW,
        keyLocation: `${site}/${CLE_INDEXNOW}.txt`,
        urlList: pages,
      }),
      signal: AbortSignal.timeout(DELAI_DE_REPONSE_MS),
    });
    if (!reponse.ok) {
      throw new Error(`IndexNow a répondu ${reponse.status}`);
    }
  }
}
