import {
  figerLaDate,
  IP_DE_MIOS,
  JARDINERIE,
  JETONS_REFUSES,
  monterLaProspection,
  statutDe,
} from '../../../../test/helpers/prospection/montage-de-la-prospection';

describe('PRO-11 suivi des prospects', () => {
  const montage = monterLaProspection();

  const suivi = (jeton?: string | null) =>
    montage.enAdmin('get', '/suivi', jeton);
  const aParis = (instant: string) => figerLaDate(`${instant}+01:00`);

  it('un prospect publié non envoyé n a rien à suivre', async () => {
    await montage.publier();

    const reponse = await suivi().expect(200);

    expect(reponse.body).toEqual([
      {
        siren: JARDINERIE.siren,
        nom: JARDINERIE.nom,
        code: 'jve7',
        url_courte: 'https://asilidesign.fr/p/jve7',
        envoye_le: null,
        premier_scan: null,
        nb_visites: 0,
        dernier_cta: null,
        a_rappeler_le: null,
      },
    ]);
  });

  it('rend le premier scan, les visites et le dernier CTA après l envoi', async () => {
    await montage.publier();
    aParis('2026-12-15T10:00:00');
    await montage.passer('/p/jve7?s=qr').expect(302);
    await montage
      .signaler('jve7', { type: 'clic_cta', canal: 'whatsapp', duree_s: 5 })
      .expect(204);
    aParis('2026-12-16T10:00:00');
    await montage
      .enAdmin('post', `/prospects/${JARDINERIE.siren}/envoi`)
      .expect(200);
    aParis('2026-12-18T10:00:00');
    await montage.passer('/p/jve7?s=qr', { ip: IP_DE_MIOS }).expect(302);
    aParis('2026-12-18T10:02:00');
    await montage
      .signaler('jve7', { type: 'clic_cta', canal: 'appel', duree_s: 48 })
      .expect(204);

    const reponse = await suivi().expect(200);

    expect(reponse.body).toEqual([
      expect.objectContaining({
        envoye_le: '2026-12-16',
        premier_scan: '2026-12-18T09:00:00.000Z',
        nb_visites: 1,
        dernier_cta: { canal: 'appel', le: '2026-12-18T09:02:00.000Z' },
        a_rappeler_le: null,
      }),
    ]);
    expect(JSON.stringify(reponse.body)).not.toContain(IP_DE_MIOS);
  });

  it('une lettre envoyée sans retour est à rappeler dix jours après', async () => {
    await montage.envoyer();
    aParis('2026-12-15T10:00:00');

    const reponse = await suivi().expect(200);

    expect(reponse.body[0]).toMatchObject({
      envoye_le: '2026-12-01',
      a_rappeler_le: '2026-12-11',
    });
  });

  it.each(JETONS_REFUSES)('le jeton %s répond %s', async (jeton, attendu) => {
    expect(await statutDe(suivi(jeton))).toBe(attendu);
  });
});
