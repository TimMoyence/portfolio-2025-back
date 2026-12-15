import { envoiSmtpSimule } from '../../../../test/factories/mailer.factory';
import {
  DESTINATAIRE,
  mailsEnvoyes,
  monterLaProspection,
  statutDe,
  sujetsEnvoyes,
} from '../../../../test/helpers/prospection/montage-de-la-prospection';

const ECRIT = "Jardinerie Val de l'Eyre vous écrit";
const MARIE = {
  nom: 'Marie',
  telephone: '06 12 34 56 78',
  message: 'Rappelez-moi',
};

describe('PRO-6 message du prospect', () => {
  const montage = monterLaProspection({ depart: 'envoye' });

  it('enregistre le message et prévient par mail', async () => {
    await montage.ecrire('jve7', MARIE).expect(201);

    const [mail] = mailsEnvoyes();
    expect(sujetsEnvoyes()).toEqual([ECRIT]);
    expect(mail.to).toBe(DESTINATAIRE);
    expect(mail.html).toContain('Rappelez-moi');
    expect(mail.text).toContain('06 12 34 56 78');
    expect(montage.depot.messages).toEqual([
      expect.objectContaining({
        prospectId: 'prospect-1',
        nom: 'Marie',
        telephone: '06 12 34 56 78',
        email: null,
        message: 'Rappelez-moi',
      }),
    ]);
  });

  it('répond à l adresse saisie', async () => {
    await montage
      .ecrire('jve7', { nom: 'Marie', email: 'marie@exemple.fr', message: 'x' })
      .expect(201);

    expect(mailsEnvoyes()[0].replyTo).toBe('marie@exemple.fr');
  });

  it.each([
    { nom: 'Marie', message: 'x' },
    { nom: 'Marie', email: '  ', message: 'x' },
    { nom: 'Marie', email: null, telephone: '', message: 'x' },
  ])('%j exige une coordonnée', async (corps) => {
    const reponse = await montage.ecrire('jve7', corps).expect(400);

    expect(JSON.stringify(reponse.body)).toContain(
      'Indiquez un téléphone ou un e-mail',
    );
    expect(montage.depot.messages).toEqual([]);
  });

  it.each([
    { ...MARIE, email: 'pas-un-mail' },
    { ...MARIE, telephone: '12345' },
    { ...MARIE, nom: '   ' },
    { ...MARIE, message: 'x'.repeat(2001) },
    { ...MARIE, nom: 'x'.repeat(101) },
  ])('%j répond 400', async (corps) => {
    await montage.ecrire('jve7', corps).expect(400);

    expect(sujetsEnvoyes()).toEqual([]);
  });

  it('le champ piège répond Invalid request', async () => {
    const reponse = await montage
      .ecrire('jve7', { ...MARIE, website: 'x' })
      .expect(400);

    expect(reponse.body.detail).toBe('Invalid request');
  });

  it('refuse le 6e envoi de l heure depuis la même IP', async () => {
    const ip = '198.51.100.66';
    for (let i = 0; i < 5; i += 1) {
      await montage.ecrire('jve7', MARIE, { ip }).expect(201);
    }

    expect(await statutDe(montage.ecrire('jve7', MARIE, { ip }))).toBe(429);
  });

  it('échappe le HTML saisi', async () => {
    await montage.ecrire('jve7', { ...MARIE, nom: '<img src=x>' }).expect(201);

    const [mail] = mailsEnvoyes();
    expect(mail.html).not.toContain('<img src=x>');
    expect(mail.html).toContain('&lt;img src=x&gt;');
  });

  it('une panne SMTP garde la réponse 201 et le message', async () => {
    envoiSmtpSimule.mockRejectedValueOnce(new Error('SMTP en panne'));

    await montage.ecrire('jve7', MARIE).expect(201);

    expect(montage.depot.messages).toHaveLength(1);
  });

  it('un code inconnu répond 404 sans mail', async () => {
    await montage.ecrire('zzzz', MARIE).expect(404);

    expect(sujetsEnvoyes()).toEqual([]);
    expect(montage.depot.messages).toEqual([]);
  });
});
