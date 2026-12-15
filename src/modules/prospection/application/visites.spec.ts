import {
  AUTRE_PROSPECT,
  figerLaDate,
  monterLaProspection,
  sujetsEnvoyes,
} from '../../../../test/helpers/prospection/montage-de-la-prospection';

const SCAN = "Jardinerie Val de l'Eyre : scan du QR";
const RETOUR = "Jardinerie Val de l'Eyre : retour sur la page";
const VISITE = { type: 'visite', duree_s: 0 };
const DEUX_MINUTES = [
  '10:00:00',
  '10:00:30',
  '10:01:00',
  '10:01:30',
  '10:02:00',
];

describe('PRO-3 visites', () => {
  const montage = monterLaProspection({ depart: 'envoye' });

  const aParis = (heure: string) => figerLaDate(`2026-12-15T${heure}+01:00`);

  it('un scan suivi de la navigation forme une visite et un mail', async () => {
    aParis('10:00:00');
    await montage.passer('/p/jve7?s=qr').expect(302);
    aParis('10:00:03');
    await montage.signaler('jve7', VISITE).expect(204);
    aParis('10:01:00');
    await montage
      .signaler('jve7', {
        type: 'section_vue',
        section: 'univers',
        duree_s: 12,
      })
      .expect(204);
    aParis('10:02:00');
    await montage
      .signaler('jve7', { type: 'fin_video', duree_s: 60 })
      .expect(204);

    expect(sujetsEnvoyes()).toEqual([SCAN]);
  });

  it('cinq passages en deux minutes forment une visite', async () => {
    for (const heure of DEUX_MINUTES) {
      aParis(heure);
      await montage.passer('/p/jve7?s=qr').expect(302);
    }

    expect(sujetsEnvoyes()).toEqual([SCAN]);
  });

  it('une page rouverte sans passage est un retour sur la page', async () => {
    for (const heure of DEUX_MINUTES) {
      aParis(heure);
      await montage.signaler('jve7', VISITE).expect(204);
    }

    expect(sujetsEnvoyes()).toEqual([RETOUR]);
  });

  it.each([
    ['10:30:00', [RETOUR, RETOUR]],
    ['10:29:59', [RETOUR]],
  ])('un événement à %s après 10:00 donne %j', async (seconde, attendus) => {
    aParis('10:00:00');
    await montage.signaler('jve7', VISITE).expect(204);
    aParis(seconde);
    await montage.signaler('jve7', VISITE).expect(204);

    expect(sujetsEnvoyes()).toEqual(attendus);
  });

  it('deux codes forment deux visites', async () => {
    await montage.envoyer(AUTRE_PROSPECT, 'k3m9');
    aParis('10:00:00');
    await montage.passer('/p/jve7?s=qr').expect(302);
    aParis('10:01:00');
    await montage.passer('/p/k3m9?s=qr').expect(302);

    expect(sujetsEnvoyes()).toEqual([
      SCAN,
      `${AUTRE_PROSPECT.nom} : scan du QR`,
    ]);
  });

  it('un formulaire en début de visite envoie seulement le mail du message', async () => {
    aParis('10:00:00');
    await montage
      .ecrire('jve7', {
        nom: 'Marie',
        telephone: '06 12 34 56 78',
        message: 'Rappelez-moi',
      })
      .expect(201);

    expect(sujetsEnvoyes()).toEqual(["Jardinerie Val de l'Eyre vous écrit"]);
  });
});
