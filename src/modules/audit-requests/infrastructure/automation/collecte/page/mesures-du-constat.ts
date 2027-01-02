import type { CheerioAPI } from 'cheerio';
import { compacterBlancs } from '../../../../../../common/domain/texte/nettoyage/compacter-blancs';
import type { MesuresDePage } from '../../../../domain/constat/constat';
import {
  attributsNonVides,
  BALISES,
  descriptionDeLaPage,
  titreDeLaPage,
} from '../../shared/page/html-signals.util';
import type { SafeFetchResult } from '../securite/safe-fetch.service';

type PageLue = Pick<SafeFetchResult, 'finalUrl' | 'ttfbMs'>;

const CARACTERE_ENCODE = /%[0-9a-f]{2}/gi;

const porteUnNumero = (lien: string): boolean =>
  /^tel:.*\d/i.test(lien.replace(CARACTERE_ENCODE, ''));

export function mesuresDuConstat($: CheerioAPI, page: PageLue): MesuresDePage {
  return {
    https: page.finalUrl.startsWith('https://'),
    titre: compacterBlancs(titreDeLaPage($) ?? ''),
    telephone: attributsNonVides($, 'a[href]', 'href').some(porteUnNumero),
    mobile: attributsNonVides($, BALISES.viewport, 'content').length > 0,
    description: descriptionDeLaPage($) !== null,
    titrePrincipal: $('h1').length > 0,
    reponseMs: Math.round(page.ttfbMs),
  };
}
