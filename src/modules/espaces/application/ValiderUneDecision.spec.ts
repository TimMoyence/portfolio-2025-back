import { envoiSmtpSimule } from '../../../../test/factories/mailer.factory';
import {
  BILAN,
  BOULANGERIE,
  DECISION,
  le,
  MAQUETTE,
  monterLesEspaces,
} from '../../../../test/helpers/espaces/montage-des-espaces';
import {
  figerLaDate,
  mailsEnvoyes,
} from '../../../../test/helpers/prospection/montage-de-la-prospection';
import type { CarnetResponseDto } from '../interfaces/dto/espace.response.dto';

const INCONNUE = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';

describe('ESP-3 · le client valide une décision une seule fois', () => {
  const montage = monterLesEspaces();

  const avecUneDecision = async (client?: string) => {
    const espace = await montage.ouvrir(client);
    const decision = await montage.ajouter(espace.id, 'decisions', DECISION);
    return { ...espace, decision };
  };

  const carnetValide = async (jeton: string, decision: string) => {
    const { status, body } = await montage.valider(jeton, decision);
    expect(status).toBe(200);
    return body as CarnetResponseDto;
  };

  it('garde le jour de Paris et prévient Tim, sans le lien secret', async () => {
    const { id, jeton, decision } = await avecUneDecision('Léa & Co');
    figerLaDate('2027-01-21T23:30:00.000Z');

    expect(await carnetValide(jeton, decision)).toMatchObject({
      client: 'Léa & Co',
      entrees: [{ id: decision, valideeLe: '2027-01-22', aValider: false }],
    });
    const mails = mailsEnvoyes();
    expect(mails).toHaveLength(1);
    expect(mails[0].subject).toContain('Léa & Co');
    expect(mails[0].text).toContain(DECISION.question);
    expect(mails[0].html).toContain('Léa &amp; Co');
    expect(mails[0].html).toContain(DECISION.question);
    expect(JSON.stringify(mails)).not.toContain(jeton);
    expect(JSON.stringify(mails)).not.toContain(id);
  });

  it('garde la première date et n’écrit pas deux fois, même après la clôture', async () => {
    const { id, jeton, decision } = await avecUneDecision();
    le('2027-01-22');
    await montage.valider(jeton, decision);
    le('2027-01-30');
    await montage.valider(jeton, decision);
    await montage.clore(id);

    expect(await carnetValide(jeton, decision)).toMatchObject({
      entrees: [{ valideeLe: '2027-01-22' }],
    });
    expect(mailsEnvoyes()).toHaveLength(1);
  });

  it('n’envoie qu’un e-mail pour deux validations au même instant', async () => {
    const { jeton, decision } = await avecUneDecision();

    const reponses = await Promise.all([
      montage.valider(jeton, decision),
      montage.valider(jeton, decision),
    ]);

    expect(reponses.map(({ status }) => status)).toEqual([200, 200]);
    expect(reponses[0].body).toEqual(reponses[1].body);
    expect(mailsEnvoyes()).toHaveLength(1);
  });

  it('garde la validation quand l’e-mail est en panne', async () => {
    const { jeton, decision } = await avecUneDecision();
    envoiSmtpSimule.mockRejectedValue(new Error('SMTP éteint'));

    expect((await montage.valider(jeton, decision)).status).toBe(200);
    expect((await montage.carnet(jeton)).entrees[0]).toMatchObject({
      aValider: false,
    });
  });

  it('répond 404 pour ce qui n’est pas une décision de cet espace', async () => {
    const boulangerie = await avecUneDecision();
    const garage = await montage.ouvrir('Garage Pau');
    const maquette = await montage.ajouter(garage.id, 'maquettes', MAQUETTE);
    const bilan = await montage.ajouter(garage.id, 'bilans', BILAN);

    for (const entree of [
      boulangerie.decision,
      maquette,
      bilan,
      INCONNUE,
      'abc',
    ]) {
      const { body } = await montage.valider(garage.jeton, entree);
      expect(body).toMatchObject({
        status: 404,
        detail: 'Décision introuvable.',
      });
    }
    expect((await montage.carnet(boulangerie.jeton)).entrees[0]).toMatchObject({
      valideeLe: null,
    });
    expect(mailsEnvoyes()).toEqual([]);
  });

  it('juge le lien, puis l’entrée, puis la clôture', async () => {
    const { id, jeton, decision } = await avecUneDecision();
    await montage.clore(id);

    expect((await montage.valider(undefined, decision)).body).toMatchObject({
      status: 404,
      detail: 'Lien invalide ou expiré.',
    });
    expect((await montage.valider(jeton, INCONNUE)).status).toBe(404);
    expect((await montage.valider(jeton, decision)).body).toMatchObject({
      status: 409,
      detail: 'Ce projet est clos.',
    });
    expect(mailsEnvoyes()).toEqual([]);
  });

  it('ne laisse pas retirer une décision validée', async () => {
    const { id, jeton, decision } = await avecUneDecision();
    await montage.valider(jeton, decision);

    const refus = await montage.enAdmin('delete', `/${id}/entrees/${decision}`);

    expect(refus.body).toMatchObject({
      status: 409,
      detail: 'Cette décision est validée.',
    });
    expect(await montage.carnet(jeton)).toMatchObject({
      client: BOULANGERIE,
      entrees: [{ id: decision }],
    });
  });
});
