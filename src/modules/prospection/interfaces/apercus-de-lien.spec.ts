import {
  JARDINERIE,
  monterLaProspection,
  statutDe,
  sujetsEnvoyes,
} from '../../../../test/helpers/prospection/montage-de-la-prospection';

const APERCUS = [
  'facebookexternalhit/1.1 Facebot Twitterbot/1.0',
  'WhatsApp/2.23.20.0',
  'Mozilla/5.0 (compatible; TelegramBot/1.0)',
  'Slackbot-LinkExpanding 1.0',
  'LinkedInBot/1.0',
  'Mozilla/5.0 (compatible; Discordbot/2.0)',
  'Mozilla/5.0 SkypeUriPreview Preview/0.5',
  'Mozilla/5.0 (compatible; Googlebot/2.1)',
  'Mozilla/5.0 (compatible; bingbot/2.0)',
  'Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 Applebot/0.1',
  'Mozilla/5.0 HeadlessChrome/120.0.0.0',
  'curl/8.4.0',
  'Wget/1.21',
  'python-requests/2.31.0',
];

describe('PRO-2 aperçus de lien', () => {
  const montage = monterLaProspection({ depart: 'publie' });

  const rienEnregistre = () => {
    expect(montage.depot.evenements).toEqual([]);
    expect(sujetsEnvoyes()).toEqual([]);
  };

  it.each(APERCUS)('%s suit la redirection sans compter', async (ua) => {
    const reponse = await montage.passer('/p/jve7?s=qr', { ua }).expect(302);

    expect(reponse.headers.location).toBe(`${JARDINERIE.urlPage}?c=jve7`);
    rienEnregistre();
  });

  it('un User-Agent vide suit la redirection sans compter', async () => {
    await montage.passer('/p/jve7', { ua: '' }).expect(302);

    rienEnregistre();
  });

  it('une requête HEAD suit la redirection sans compter', async () => {
    await montage.requete().head('/p/jve7').expect(302);

    rienEnregistre();
  });

  it('une requête HEAD sur un code inconnu répond 404', async () => {
    expect(await statutDe(montage.requete().head('/p/zzzz'))).toBe(404);
  });

  it('Safari sur iPhone compte un scan du QR', async () => {
    await montage.passer('/p/jve7?s=qr').expect(302);

    expect(montage.depot.evenements.map((e) => e.source)).toEqual(['qr']);
  });
});
