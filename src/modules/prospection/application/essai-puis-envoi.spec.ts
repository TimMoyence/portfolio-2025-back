import {
  figerLaDate,
  JARDINERIE,
  monterLaProspection,
  sujetsEnvoyes,
} from '../../../../test/helpers/prospection/montage-de-la-prospection';

const SCAN = "Jardinerie Val de l'Eyre : scan du QR";

describe('PRO-18 un essai puis l envoi', () => {
  const montage = monterLaProspection({ depart: 'publie' });

  it('un vrai scan 5 min après un essai fait sa propre visite', async () => {
    figerLaDate('2026-12-01T09:50:00+01:00');
    await montage.passer('/p/jve7?s=qr').expect(302);
    await montage.depot.marquerEnvoye(
      JARDINERIE.siren,
      new Date('2026-12-01T10:00:00+01:00'),
    );
    figerLaDate('2026-12-01T10:05:00+01:00');
    await montage.passer('/p/jve7?s=qr').expect(302);

    expect(sujetsEnvoyes()).toEqual([`[essai] ${SCAN}`, SCAN]);
  });
});
