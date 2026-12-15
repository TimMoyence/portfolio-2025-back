import {
  JARDINERIE,
  JETONS_REFUSES,
  monterLaProspection,
  statutDe,
} from '../../../../test/helpers/prospection/montage-de-la-prospection';

const FICHE = {
  siren: JARDINERIE.siren,
  nom: JARDINERIE.nom,
  slug: JARDINERIE.slug,
  url_page: JARDINERIE.urlPage,
};
const CODE = /^[abcdefghjkmnpqrstuvwxyz23456789]{4}$/;

describe('publication du prospect', () => {
  const montage = monterLaProspection();

  const publier = (corps: object, jeton?: string | null) =>
    montage.enAdmin('post', '/prospects', jeton).send(corps);

  it('enregistre le prospect et rend un code court', async () => {
    const reponse = await publier(FICHE).expect(201);

    expect(reponse.body).toEqual({ code: expect.stringMatching(CODE) });
    expect(montage.depot.prospects).toEqual([
      expect.objectContaining({
        siren: FICHE.siren,
        nom: FICHE.nom,
        slug: FICHE.slug,
        urlPage: FICHE.url_page,
        code: reponse.body.code,
        envoyeA: null,
      }),
    ]);
  });

  it('une republication garde le code et met à jour nom et URL', async () => {
    const premier = await publier(FICHE).expect(201);
    const nouvelle = 'https://timmoyence.github.io/jardinerie-v2/';

    const second = await publier({
      ...FICHE,
      nom: 'Jardinerie du Val',
      url_page: nouvelle,
    }).expect(201);

    expect(second.body.code).toBe(premier.body.code);
    expect(montage.depot.prospects).toEqual([
      expect.objectContaining({ nom: 'Jardinerie du Val', urlPage: nouvelle }),
    ]);
  });

  it('PRO-20 une republication qui change de slug libère l ancien', async () => {
    const premier = await publier(FICHE).expect(201);

    const second = await publier({ ...FICHE, slug: 'jve' }).expect(201);
    const autre = await publier({ ...FICHE, siren: '528095664' }).expect(201);

    expect(second.body.code).toBe(premier.body.code);
    expect(autre.body.code).not.toBe(premier.body.code);
    expect(montage.depot.prospects).toEqual([
      expect.objectContaining({ siren: FICHE.siren, slug: 'jve' }),
      expect.objectContaining({ siren: '528095664', slug: FICHE.slug }),
    ]);
  });

  it('deux prospects ne partagent jamais un code', async () => {
    const codes = new Set<string>();
    for (let i = 0; i < 20; i += 1) {
      const reponse = await publier({
        ...FICHE,
        siren: String(100000000 + i),
        slug: `prospect-${i}`,
      }).expect(201);
      codes.add(reponse.body.code as string);
    }

    expect(codes.size).toBe(20);
  });

  it('un slug pris par un autre SIREN répond 409', async () => {
    await publier(FICHE).expect(201);

    const reponse = await publier({ ...FICHE, siren: '528095664' }).expect(409);

    expect(reponse.body.detail).toBe(
      'Le slug jardinerie-val-de-l-eyre est déjà pris par le SIREN 479342875',
    );
  });

  it.each([
    { siren: '12345' },
    { url_page: `${'http'}://timmoyence.github.io/x/` },
    { url_page: 'https://timmoyence.github.io/x/?a=1' },
    { url_page: 'https://timmoyence.github.io/x/#haut' },
    { slug: '../x' },
    { slug: 'Jardinerie Val' },
  ])('%j répond 400', async (ecart) => {
    await publier({ ...FICHE, ...ecart }).expect(400);

    expect(montage.depot.prospects).toEqual([]);
  });

  it.each(JETONS_REFUSES)('le jeton %s répond %s', async (jeton, attendu) => {
    expect(await statutDe(publier(FICHE, jeton))).toBe(attendu);
    expect(montage.depot.prospects).toEqual([]);
  });
});
