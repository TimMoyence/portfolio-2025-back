import { espionnerLesAvertissements } from '../../../../test/helpers/depot/avertissements';
import {
  BOULANGERIE,
  monterLesEspaces,
} from '../../../../test/helpers/espaces/montage-des-espaces';
import { mailsEnvoyes } from '../../../../test/helpers/prospection/montage-de-la-prospection';
import { flushPromises } from '../../../../test/helpers/temps/flush-promises';

const PAR = 'Recommandé par';

describe('REC-1 · un message dit qui recommande', () => {
  const montage = monterLesEspaces();
  espionnerLesAvertissements();

  const codeDe = async (jeton: string): Promise<string> => {
    const { lienDeRecommandation } = await montage.carnet(jeton);
    expect(lienDeRecommandation).toEqual(
      expect.stringContaining('/fr/contact?recommandation='),
    );
    return lienDeRecommandation.split('=')[1];
  };

  const mailRecu = async (corps: object) => {
    const reponse = await montage.ecrire(corps);
    await flushPromises();
    expect(reponse.status).toBe(201);
    expect(reponse.body).toEqual({ httpCode: 201, message: 'Contact cree' });
    expect(montage.messagesGardes()).toHaveLength(1);
    expect(mailsEnvoyes()).toHaveLength(1);
    return mailsEnvoyes()[0];
  };

  it('annonce le client dont le code accompagne le message', async () => {
    const { jeton } = await montage.ouvrir();
    await montage.ouvrir('Garage Pau');

    const { text, html } = await mailRecu({
      recommandation: await codeDe(jeton),
    });

    expect(text).toContain(`${PAR} ${BOULANGERIE}`);
    expect(html).toContain(`${PAR} ${BOULANGERIE}`);
    expect(JSON.stringify(montage.messagesGardes())).not.toContain(
      'recommandation',
    );
  });

  it.each([
    ['absent', undefined],
    ['nul', null],
    ['vide', ''],
    ['numérique', 42],
    ['mal formé', 'abc'],
    ['inconnu', '3f2504e0-4f89-41d3-9a0c-0305e82c3301'],
    ['de 10 000 caractères', 'a'.repeat(10_000)],
    ['en tableau', ['3f2504e0-4f89-41d3-9a0c-0305e82c3301']],
    ['en objet', { a: 1 }],
  ])('envoie le message sans recommandation, code %s', async (_cas, code) => {
    await montage.ouvrir();

    const { text, html } = await mailRecu({ recommandation: code });

    expect(text + html).not.toContain(PAR);
  });

  it('garde le même code après un nouveau lien, et après la clôture', async () => {
    const { id, jeton } = await montage.ouvrir();
    const code = await codeDe(jeton);
    await montage.enAdmin('post', `/${id}/lien`);
    await montage.clore(id);

    expect((await mailRecu({ recommandation: code })).text).toContain(
      `${PAR} ${BOULANGERIE}`,
    );
  });

  it('oublie le code d’un espace effacé', async () => {
    const { jeton } = await montage.ouvrir();
    const code = await codeDe(jeton);
    montage.depot.gardes = [];

    expect((await mailRecu({ recommandation: code })).text).not.toContain(PAR);
  });

  it('garde et envoie le message quand la recherche du code échoue', async () => {
    const { jeton } = await montage.ouvrir();
    const code = await codeDe(jeton);
    const recherche = jest
      .spyOn(montage.depot, 'parCodeDeRecommandation')
      .mockRejectedValue(new Error('base éteinte'));

    expect((await mailRecu({ recommandation: code })).text).not.toContain(PAR);
    expect(recherche).toHaveBeenCalled();
    recherche.mockRestore();
  });

  it('ne garde ni ne journalise le code porté par l’adresse de la page', async () => {
    const { jeton } = await montage.ouvrir();
    const code = await codeDe(jeton);

    await montage
      .ecrire({ recommandation: code })
      .set(
        'Referer',
        `https://asilidesign.fr/fr/contact?source=mail&recommandation=${code}`,
      )
      .expect(201);

    expect(montage.messagesGardes()).toEqual([
      expect.objectContaining({
        referer:
          'https://asilidesign.fr/fr/contact?source=mail&recommandation=[REDACTED]',
      }),
    ]);
    expect(montage.lignes.join('')).toContain('/contacts');
    expect(montage.lignes.join('')).not.toContain(code);
  });

  it('échappe le nom du client dans l’e-mail', async () => {
    const { jeton } = await montage.ouvrir('Léa & Co');

    const { html } = await mailRecu({ recommandation: await codeDe(jeton) });

    expect(html).toContain(`${PAR} Léa &amp; Co`);
  });

  it('n’ouvre jamais un espace avec le code', async () => {
    const { jeton } = await montage.ouvrir();
    const code = await codeDe(jeton);

    expect(code).not.toBe('');
    expect(jeton).not.toContain(code.replaceAll('-', ''));
    for (const essai of [code, code.replaceAll('-', '').repeat(2)]) {
      expect((await montage.lire(essai)).status).toBe(404);
    }
  });
});
