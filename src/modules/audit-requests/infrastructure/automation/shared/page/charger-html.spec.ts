import { load } from 'cheerio';
import { HomepageAnalyzerService } from '../../collecte/page/homepage-analyzer.service';
import type { SafeFetchResult } from '../../collecte/securite/safe-fetch.service';
import { pageDeSite } from '../../../../../../../test/factories/audits/page-de-site.factory';
import { chargerHtml, PageTropComplexeError } from './charger-html';

const PROFONDE = '<b>'.repeat(40_000);
const LONGUE_A_LIRE = `<div ${Array.from(
  { length: 600_000 },
  (_, rang) => `a${rang}`,
).join(' ')}>`;
const QUI_SE_DEPLIE = `<p>${Array.from(
  { length: 400 },
  (_, rang) => `<b id=${rang}>`,
).join('')}</p>${'<p>x</p>'.repeat(6000)}`;

describe('CST-4 · une page piégée ne bloque pas le serveur', () => {
  it.each([
    ['vide', ''],
    [
      'courante',
      pageDeSite({ corps: '<p>Pain 🍞 <br>frais</p>'.repeat(5000) }),
    ],
    [
      'mal fermée',
      '<title>Pain</title><!-- pain --><ul><li>un<li>deux</ul><noscript><p>a</noscript><table><tr><td>b',
    ],
    ['de 500 niveaux', '<div>'.repeat(500)],
    ['de 3 Mo', '<p>Pain frais</p>'.repeat(176_000)],
  ])(
    'lit une page %s comme l’analyseur d’origine',
    async (_cas, html) => {
      expect((await chargerHtml(html)).html()).toBe(load(html).html());
    },
    20_000,
  );

  it('abandonne une page qui demande trop de calcul, en laissant passer les autres demandes', async () => {
    let passages = 0;
    const autresDemandes = setInterval(() => (passages += 1), 1);

    const issue: unknown = await chargerHtml(LONGUE_A_LIRE).catch(
      (erreur: unknown) => erreur,
    );
    clearInterval(autresDemandes);

    expect(issue).toBeInstanceOf(PageTropComplexeError);
    expect(passages).toBeGreaterThan(10);
  }, 20_000);

  it.each([
    ['trop profonde en <b>', PROFONDE],
    ['trop profonde en <div>', '<div>'.repeat(40_000)],
    ['qui se déplie en millions de balises', QUI_SE_DEPLIE],
    ['faite de commentaires', '<!---->'.repeat(500_000)],
  ])(
    'refuse une page %s avant de la parcourir',
    async (_cas, html) => {
      const issue: unknown = await chargerHtml(html).catch(
        (erreur: unknown) => erreur,
      );

      expect(issue).toBeInstanceOf(PageTropComplexeError);
    },
    20_000,
  );

  it('s’arrête quand la visite n’a plus de temps', async () => {
    await expect(
      chargerHtml(LONGUE_A_LIRE, AbortSignal.timeout(50)),
    ).rejects.toMatchObject({ name: 'TimeoutError' });
  }, 20_000);

  it('protège aussi l’accueil du diagnostic complet', async () => {
    const reponse: SafeFetchResult = {
      requestedUrl: 'https://boulangerie-exemple.fr/',
      finalUrl: 'https://boulangerie-exemple.fr/',
      redirectChain: [],
      statusCode: 200,
      headers: {},
      body: PROFONDE,
      ttfbMs: 1,
      totalMs: 1,
      contentLength: null,
    };

    await expect(
      (async () => new HomepageAnalyzerService().analyze(reponse))(),
    ).rejects.toThrow(PageTropComplexeError);
  }, 40_000);
});
