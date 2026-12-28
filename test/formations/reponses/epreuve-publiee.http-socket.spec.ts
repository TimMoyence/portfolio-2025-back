import { ouvrirTirages } from '../../../src/modules/formations/domain/cours/tirage/OuvertureTirages';
import { COURS_B1_12 } from '../../../src/modules/formations/infrastructure/contenus/b1/b1-12/b1-12.cours';
import { buildCoursDuContenu } from '../../factories/formations/cours/contenus-de-cours.factory';
import { tireurSequentiel } from '../../factories/formations/cours/cours.factory';
import { posteEnSeance } from '../../helpers/formations/seance/poste-http';

const RETENUE = {
  correcte: null,
  libelleConfusion: null,
  calcul: null,
  lecon: null,
};

describe('B112-1 · l’épreuve publiée se corrige question par question', () => {
  const cours = buildCoursDuContenu(COURS_B1_12);
  const bareme = ouvrirTirages(cours, tireurSequentiel());
  const posteSur = (id: string, ecranId: string) =>
    posteEnSeance({ cours, bareme, question: { id, ecranId } });
  const seuil = posteSur('b1-12-b-sortie', 'B1-12-A2-03-PARTIE-B-ALGORITHME');
  const premiere = posteSur('b1-12-a-global', 'B1-12-A2-01-PARTIE-A');
  const deuxieme = posteSur('b1-12-a-moyen', 'B1-12-A2-01-PARTIE-A');

  const relueDe = async (
    poste: ReturnType<typeof posteEnSeance>,
  ): Promise<unknown> => {
    const { body } = await poste.relire().expect(200);
    return (body as { reponses: unknown[] }).reponses[0];
  };

  it('sert, une fois révélée, la relance propre à l’erreur commise', async () => {
    await seuil.repondre(2020).expect(201);
    expect(await relueDe(seuil)).toMatchObject(RETENUE);

    seuil.piloter({ revele: true });

    expect(await relueDe(seuil)).toMatchObject({
      correcte: false,
      libelleConfusion: expect.stringContaining(
        'À la sortie, U vaut 92 ou plus',
      ),
      secondEssaiOuvert: false,
    });
  });

  it('rend le verdict de la question corrigée et retient celui des autres', async () => {
    await premiere.repondre(12.5).expect(201);
    await deuxieme.repondre(3.61).expect(201);
    premiere.piloter({ explicationsDevoilees: 1 });
    deuxieme.piloter({ explicationsDevoilees: 1 });

    expect(await relueDe(premiere)).toMatchObject({
      correcte: false,
      calcul: expect.stringContaining('18,06'),
      lecon: 'Leçon : les évolutions en pourcentage',
      secondEssaiOuvert: false,
    });
    expect(await relueDe(deuxieme)).toMatchObject(RETENUE);
  });

  it('garde en rythme libre les leçons et la fiche fermées jusqu’à la correction de toute l’épreuve', async () => {
    const parties = COURS_B1_12.ecrans
      .filter(({ brique }) => brique === 'questionnaire')
      .map(({ screenId }) => screenId);
    const reveler = (ids: readonly string[]) =>
      seuil.changerLaSeance({
        pilotageEcrans: Object.fromEntries(
          ids.map((id) => [id, { revele: true }]),
        ),
      });
    const fermes = async (): Promise<string[]> => {
      const { body } = await seuil.sujet().expect(200);
      return (body as { ecrans: { id: string; type: string }[] }).ecrans
        .filter(({ type }) => type === 'ecran-verrouille')
        .map(({ id }) => id);
    };
    const apresLEpreuve = COURS_B1_12.ecrans
      .slice(COURS_B1_12.ecrans.length - 6)
      .map(({ screenId }) => screenId);

    expect(await fermes()).toEqual(apresLEpreuve);
    reveler(parties.slice(1));
    expect(await fermes()).toEqual(apresLEpreuve);
    reveler(parties);
    expect(await fermes()).toEqual([]);
    reveler([]);
    seuil.changerLaSeance({ etat: 'terminee' });
    expect(await fermes()).toEqual([]);
  });

  it('laisse le formateur montrer une leçon en rythme piloté', async () => {
    seuil.changerLaSeance({
      modeRythme: 'pilote',
      ecranCourant: COURS_B1_12.ecrans.length - 6,
    });

    const { body } = await seuil.sujet().expect(200);
    expect((body as { ecrans: { type: string }[] }).ecrans.at(-6)?.type).toBe(
      'fp-story',
    );
  });
});
