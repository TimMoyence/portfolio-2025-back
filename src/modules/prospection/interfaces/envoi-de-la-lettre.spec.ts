import {
  figerLaDate,
  JARDINERIE,
  monterLaProspection,
  sujetsEnvoyes,
} from '../../../../test/helpers/prospection/montage-de-la-prospection';

const ENVOI = `/prospects/${JARDINERIE.siren}/envoi`;
const SCAN = "Jardinerie Val de l'Eyre : scan du QR";

describe('PRO-10 envoi de la lettre', () => {
  const montage = monterLaProspection({ depart: 'publie' });

  const aParis = (instant: string) => figerLaDate(`${instant}+01:00`);
  const marquer = () => montage.enAdmin('post', ENVOI);
  const suivi = async () =>
    (await montage.enAdmin('get', '/suivi').expect(200)).body[0] as Record<
      string,
      unknown
    >;

  it('enregistre l instant et rend le jour de Paris', async () => {
    aParis('2026-12-16T23:30:00');

    const reponse = await marquer().expect(200);

    expect(reponse.body).toEqual({ envoye_le: '2026-12-16' });
    expect(montage.depot.prospects[0].envoyeA).toEqual(
      new Date('2026-12-16T22:30:00.000Z'),
    );
  });

  it('un second marquage répond 409 et garde la date', async () => {
    aParis('2026-12-16T10:00:00');
    await marquer().expect(200);
    aParis('2026-12-18T10:00:00');

    const reponse = await marquer().expect(409);

    expect(reponse.body.detail).toBe('Déjà marquée envoyée le 16/12/2026');
    expect(montage.depot.prospects[0].envoyeA).toEqual(
      new Date('2026-12-16T09:00:00.000Z'),
    );
  });

  it('un SIREN non publié répond 404', async () => {
    const reponse = await montage
      .enAdmin('post', '/prospects/111111111/envoi')
      .expect(404);

    expect(reponse.body.detail).toBe(
      "Publiez d'abord : pas de code court pour 111111111",
    );
  });

  it('un scan avant l envoi est un essai, hors du suivi', async () => {
    aParis('2026-12-16T09:00:00');
    await montage.passer('/p/jve7?s=qr').expect(302);
    aParis('2026-12-16T10:00:00');
    await marquer().expect(200);

    expect(sujetsEnvoyes()).toEqual([`[essai] ${SCAN}`]);
    expect(await suivi()).toMatchObject({ premier_scan: null, nb_visites: 0 });
  });

  it('un scan après l envoi est compté', async () => {
    aParis('2026-12-16T10:00:00');
    await marquer().expect(200);
    aParis('2026-12-16T10:05:00');
    await montage.passer('/p/jve7?s=qr').expect(302);

    expect(sujetsEnvoyes()).toEqual([SCAN]);
    expect(await suivi()).toMatchObject({
      premier_scan: '2026-12-16T09:05:00.000Z',
      nb_visites: 1,
    });
  });

  it('un message avant l envoi part en essai', async () => {
    await montage
      .ecrire('jve7', { nom: 'Tim', email: 'tim@exemple.fr', message: 'test' })
      .expect(201);

    expect(sujetsEnvoyes()).toEqual([
      "[essai] Jardinerie Val de l'Eyre vous écrit",
    ]);
  });
});
