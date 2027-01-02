import { JETONS_REFUSES } from '../../../../test/helpers/prospection/montage-de-la-prospection';
import {
  BOULANGERIE,
  jetonDuLien,
  monterLesEspaces,
} from '../../../../test/helpers/espaces/montage-des-espaces';
import { empreinteSha256 } from '../../../common/domain/crypto/empreintes';

const LIEN_INVALIDE = { status: 404, detail: 'Lien invalide ou expiré.' };
const INCONNU = '0'.repeat(64);

const LIEN_DE_RECOMMANDATION = expect.stringMatching(
  /^https:\/\/asilidesign\.fr\/fr\/contact\?recommandation=[0-9a-f-]{36}$/,
) as string;

describe('ESP-1 · un espace s’ouvre par un lien secret', () => {
  const montage = monterLesEspaces();

  it('rend une seule fois le lien, et ne garde que son empreinte', async () => {
    const { id, lien, jeton } = await montage.ouvrir();

    expect(lien).toMatch(
      /^https:\/\/asilidesign\.fr\/fr\/espace#[0-9a-f]{64}$/,
    );
    expect(montage.depot.gardes[0].empreinte).toBe(empreinteSha256(jeton));
    expect(JSON.stringify(montage.depot.gardes)).not.toContain(jeton);

    const liste = await montage.enAdmin('get', '');
    expect(liste.body).toEqual([
      {
        id,
        client: BOULANGERIE,
        miseEnLigneLe: null,
        clos: false,
        lienDeRecommandation: LIEN_DE_RECOMMANDATION,
        echeance: null,
        entrees: [],
      },
    ]);
  });

  it('ouvre le carnet par le jeton du corps, sans l’écrire au journal', async () => {
    const { jeton } = await montage.ouvrir(BOULANGERIE, '2026-02-12');

    expect(await montage.carnet(jeton)).toEqual({
      client: BOULANGERIE,
      miseEnLigneLe: '2026-02-12',
      clos: false,
      lienDeRecommandation: LIEN_DE_RECOMMANDATION,
      entrees: [],
    });
    expect(montage.lignes.join('')).toContain('espaces/carnet');
    expect(montage.lignes.join('')).not.toContain(jeton);
  });

  it('coupe l’ancien lien en donnant le nouveau', async () => {
    const ancien = await montage.ouvrir();

    const reponse = await montage.enAdmin('post', `/${ancien.id}/lien`);

    expect(reponse.status).toBe(201);
    const nouveau = jetonDuLien((reponse.body as { lien: string }).lien);
    expect(nouveau).not.toBe(ancien.jeton);
    expect((await montage.carnet(nouveau)).client).toBe(BOULANGERIE);
    expect((await montage.lire(ancien.jeton)).body).toMatchObject(
      LIEN_INVALIDE,
    );
  });

  it.each([undefined, null, '', 42, 'abc', INCONNU, { a: 1 }])(
    'refuse le jeton %j comme un lien invalide',
    async (jeton) => {
      await montage.ouvrir();

      expect((await montage.lire(jeton)).body).toMatchObject(LIEN_INVALIDE);
    },
  );

  it('ne lit jamais le jeton dans l’adresse', async () => {
    const { jeton } = await montage.ouvrir();

    const reponse = await montage.enClient(`carnet?token=${jeton}`);

    expect(reponse.body).toMatchObject(LIEN_INVALIDE);
  });

  it.each([
    { client: '' },
    { client: '   ' },
    { client: 'a'.repeat(101) },
    { client: BOULANGERIE, miseEnLigneLe: '2027-02-30' },
    { client: BOULANGERIE, miseEnLigneLe: '12/02/2027' },
    { client: BOULANGERIE, miseEnLigneLe: '2027-02-12T10:00:00Z' },
    { client: BOULANGERIE, miseEnLigneLe: 20270212 },
  ])('refuse d’ouvrir %j', async (corps) => {
    expect((await montage.enAdmin('post', '', corps)).status).toBe(400);
    expect(montage.depot.gardes).toEqual([]);
  });

  it('ouvre deux espaces pour deux clients de même nom', async () => {
    const premier = await montage.ouvrir('a'.repeat(100));
    const second = await montage.ouvrir('a'.repeat(100));

    expect(second.id).not.toBe(premier.id);
    expect(second.jeton).not.toBe(premier.jeton);
    expect(montage.depot.gardes).toHaveLength(2);
  });

  it('change puis retire la date prévue, tant que l’espace est ouvert', async () => {
    const { id, jeton } = await montage.ouvrir(BOULANGERIE, '2027-02-12');
    const dater = (miseEnLigneLe: unknown) =>
      montage.enAdmin('patch', `/${id}`, { miseEnLigneLe });
    const datePrevue = async () => (await montage.carnet(jeton)).miseEnLigneLe;

    expect((await dater('2027-02-20')).body).toMatchObject({
      miseEnLigneLe: '2027-02-20',
    });
    expect(await datePrevue()).toBe('2027-02-20');
    expect((await dater('2027-02-30')).status).toBe(400);
    expect((await dater(undefined)).status).toBe(400);
    expect(await datePrevue()).toBe('2027-02-20');
    expect((await dater(null)).status).toBe(200);
    expect(await datePrevue()).toBeNull();

    await montage.clore(id);
    expect((await dater('2027-03-01')).body).toMatchObject({
      status: 409,
      detail: 'Cet espace est clos. Rouvrez-le pour changer la date.',
    });
  });

  it('répond 404 pour un espace inconnu ou un identifiant mal formé', async () => {
    const inconnu = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';

    for (const id of [inconnu, 'abc']) {
      expect((await montage.enAdmin('post', `/${id}/lien`)).status).toBe(404);
      expect(
        (await montage.enAdmin('patch', `/${id}`, { miseEnLigneLe: null }))
          .status,
      ).toBe(404);
    }
  });

  it.each(JETONS_REFUSES)('le compte %s reçoit %s', async (compte, attendu) => {
    const { id } = await montage.ouvrir();
    const avant = structuredClone(montage.depot.gardes);
    const essais = [
      montage.enAdmin('get', '', undefined, compte),
      montage.enAdmin('post', '', { client: 'X' }, compte),
      montage.enAdmin('post', `/${id}/lien`, undefined, compte),
      montage.enAdmin('patch', `/${id}`, { miseEnLigneLe: null }, compte),
    ];

    for (const essai of essais) expect((await essai).status).toBe(attendu);
    expect(montage.depot.gardes).toEqual(avant);
  });
});
