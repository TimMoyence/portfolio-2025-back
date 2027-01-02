import {
  BILAN,
  DECISION,
  le,
  MAQUETTE,
  monterLesEspaces,
} from '../../../../test/helpers/espaces/montage-des-espaces';
import {
  figerLaDate,
  JETONS_REFUSES,
} from '../../../../test/helpers/prospection/montage-de-la-prospection';
import type { CarnetResponseDto } from '../interfaces/dto/espace.response.dto';

const resume = ({ entrees }: CarnetResponseDto) =>
  entrees.map(({ type, ajouteeLe }) => `${type} du ${ajouteeLe.slice(8)}`);

describe('ESP-2 · le carnet montre d’abord ce qui attend une réponse', () => {
  const montage = monterLesEspaces();

  it('rend chaque sorte d’entrée avec son jour et ce qui reste à valider', async () => {
    const { id, jeton } = await montage.ouvrir();
    le('2027-01-21');
    const decision = await montage.ajouter(id, 'decisions', DECISION);
    const maquette = await montage.ajouter(id, 'maquettes', MAQUETTE);
    const bilan = await montage.ajouter(id, 'bilans', BILAN);
    const ajouteeLe = '2027-01-21';

    expect((await montage.carnet(jeton)).entrees).toEqual([
      {
        id: decision,
        ajouteeLe,
        type: 'decision',
        ...DECISION,
        valideeLe: null,
        aValider: true,
      },
      { id: bilan, ajouteeLe, type: 'bilan', ...BILAN },
      { id: maquette, ajouteeLe, type: 'maquette', ...MAQUETTE },
    ]);
  });

  it('date une entrée du jour de Paris', async () => {
    const { id, jeton } = await montage.ouvrir();
    figerLaDate('2027-01-21T23:30:00.000Z');
    await montage.ajouter(id, 'bilans', BILAN);

    expect(resume(await montage.carnet(jeton))).toEqual(['bilan du 22']);
  });

  it('place les décisions à valider en tête, puis le plus récent', async () => {
    const { id, jeton } = await montage.ouvrir();
    le('2027-01-21');
    const premiere = await montage.ajouter(id, 'decisions', DECISION);
    le('2027-01-25');
    await montage.ajouter(id, 'decisions', DECISION);
    le('2027-01-28');
    await montage.ajouter(id, 'maquettes', MAQUETTE);

    expect(resume(await montage.carnet(jeton))).toEqual([
      'decision du 25',
      'decision du 21',
      'maquette du 28',
    ]);

    await montage.valider(jeton, premiere);

    expect(resume(await montage.carnet(jeton))).toEqual([
      'decision du 25',
      'maquette du 28',
      'decision du 21',
    ]);
  });

  it('n’a plus rien à valider une fois l’espace clos', async () => {
    const { id, jeton } = await montage.ouvrir();
    le('2027-01-21');
    await montage.ajouter(id, 'decisions', DECISION);
    le('2027-01-28');
    await montage.ajouter(id, 'maquettes', MAQUETTE);
    await montage.clore(id);

    const carnet = await montage.carnet(jeton);

    expect(carnet.clos).toBe(true);
    expect(resume(carnet)).toEqual(['maquette du 28', 'decision du 21']);
    expect(carnet.entrees[1]).toMatchObject({ aValider: false });
  });

  it('retire une maquette au mauvais lien, puis garde la bonne', async () => {
    const { id, jeton } = await montage.ouvrir();
    const fausse = await montage.ajouter(id, 'maquettes', {
      lien: 'https://exemple.fr/faux',
    });

    const retrait = await montage.enAdmin('delete', `/${id}/entrees/${fausse}`);
    expect(retrait.status).toBe(200);
    expect(retrait.body).toMatchObject({ id, entrees: [] });
    await montage.ajouter(id, 'maquettes', MAQUETTE);

    expect((await montage.carnet(jeton)).entrees).toEqual([
      expect.objectContaining(MAQUETTE),
    ]);
    expect(
      (await montage.enAdmin('delete', `/${id}/entrees/${fausse}`)).status,
    ).toBe(404);
  });

  it('n’ajoute rien à un espace clos, mais en retire une entrée', async () => {
    const { id } = await montage.ouvrir();
    const maquette = await montage.ajouter(id, 'maquettes', MAQUETTE);
    await montage.clore(id);

    const refus = await montage.enAdmin('post', `/${id}/bilans`, BILAN);

    expect(refus.body).toMatchObject({
      status: 409,
      detail: 'Cet espace est clos. Rouvrez-le pour ajouter une entrée.',
    });
    expect(
      (await montage.enAdmin('delete', `/${id}/entrees/${maquette}`)).body,
    ).toMatchObject({ entrees: [] });
  });

  it.each([
    ['maquettes', { lien: MAQUETTE.lien.replace('https', 'http') }],
    ['maquettes', { lien: 'javascript:alert(1)' }],
    ['maquettes', { lien: 'exemple.fr' }],
    ['maquettes', { lien: `https://exemple.fr/${'a'.repeat(2048)}` }],
    ['maquettes', { ...MAQUETTE, recommandation: 'Oui' }],
    ['decisions', { ...DECISION, question: ' ' }],
    ['decisions', { ...DECISION, question: 'q'.repeat(201) }],
    ['decisions', { ...DECISION, recommandation: '' }],
    ['decisions', { ...DECISION, recommandation: 'r'.repeat(1001) }],
    ['bilans', { texte: '' }],
    ['bilans', { texte: 't'.repeat(5001) }],
    ['bilans', { ...BILAN, lien: MAQUETTE.lien }],
    ['bilans', { ...BILAN, ajouteeLe: '2027-01-01' }],
  ])('refuse en %s %j', async (sorte, corps) => {
    const { id } = await montage.ouvrir();

    expect(
      (await montage.enAdmin('post', `/${id}/${sorte}`, corps)).status,
    ).toBe(400);
    expect(montage.depot.gardes[0].entrees).toEqual([]);
  });

  it('ne montre ni ne retire jamais l’entrée d’un autre client', async () => {
    const boulangerie = await montage.ouvrir();
    const garage = await montage.ouvrir('Garage Pau');
    const maquette = await montage.ajouter(
      boulangerie.id,
      'maquettes',
      MAQUETTE,
    );

    expect((await montage.carnet(garage.jeton)).entrees).toEqual([]);
    expect(
      (await montage.enAdmin('delete', `/${garage.id}/entrees/${maquette}`))
        .status,
    ).toBe(404);
    expect((await montage.carnet(boulangerie.jeton)).entrees).toHaveLength(1);
  });

  it.each(JETONS_REFUSES)('le compte %s reçoit %s', async (compte, attendu) => {
    const { id } = await montage.ouvrir();
    const maquette = await montage.ajouter(id, 'maquettes', MAQUETTE);
    const essais = [
      montage.enAdmin('post', `/${id}/maquettes`, MAQUETTE, compte),
      montage.enAdmin('post', `/${id}/decisions`, DECISION, compte),
      montage.enAdmin('post', `/${id}/bilans`, BILAN, compte),
      montage.enAdmin(
        'delete',
        `/${id}/entrees/${maquette}`,
        undefined,
        compte,
      ),
    ];

    for (const essai of essais) expect((await essai).status).toBe(attendu);
    expect(montage.depot.gardes[0].entrees).toHaveLength(1);
  });
});
