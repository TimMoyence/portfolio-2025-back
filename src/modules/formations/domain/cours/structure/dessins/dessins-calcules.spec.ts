import { buildEcranDeBrique } from '../../../../../../../test/factories/formations/cours/ecrans-stockes.factory';
import { buildNumeriqueStockee } from '../../../../../../../test/factories/formations/cours/questions-stockees.factory';
import {
  buildCoursConforme,
  fuitesDeConfidentialite,
  lireEcranStocke,
  recomposer,
} from '../../../../../../../test/factories/formations/cours/structure.factory';
import { avecVirgule } from '../../../../../../common/domain/nombres/ecriture-francaise';
import { parseVisualPresentation } from '../VisualPresentation';

interface Groupe {
  readonly label: string;
  readonly size: number;
  readonly marked?: { readonly label: string; readonly size: number };
}

const MINEURS: Groupe = {
  label: 'Moins de 18 ans',
  size: 60,
  marked: { label: 'Avec la carte', size: 24 },
};
const MAJEURS: Groupe = { label: '18 ans et plus', size: 140 };

const effectifs = (groups: readonly Groupe[], total?: number) => ({
  renderer: 'effectifs',
  props: {
    title: 'La salle',
    groups,
    ...(total === undefined ? {} : { total }),
    description: 'Un point par spectateur, rangé par groupe.',
  },
});

const groupes = (...tailles: readonly number[]): readonly Groupe[] =>
  tailles.map((size, rang) => ({ label: `Groupe ${rang + 1}`, size }));

const INTERETS = [500, 341.4, 174.86];
const CAPITAL = [3172.09, 3330.69, 3497.23];

const empilees = (
  interets: readonly number[] = INTERETS,
  capital: readonly number[] = CAPITAL,
) => ({
  renderer: 'chart',
  props: {
    title: 'L’annuité',
    kind: 'stacked',
    labels: ['Année 1', 'Année 2', 'Année 3'],
    series: [
      { label: 'Intérêts', values: interets },
      { label: 'Capital remboursé', values: capital },
    ],
    unit: '€',
    description: 'Trois barres de même hauteur, intérêts et capital empilés.',
  },
});

const refusDe = (presentation: unknown): string => {
  try {
    parseVisualPresentation(presentation);
  } catch (erreur) {
    return String(erreur);
  }
  return 'accepté';
};

describe('ERR-1 · un dessin dit le nombre qu’il montre', () => {
  it.each([
    [
      'une salle de 200, dont 24 marqués sur 60',
      effectifs([MINEURS, MAJEURS], 200),
    ],
    ['un effectif sans total écrit', effectifs([MINEURS, MAJEURS])],
    [
      'un sous-groupe égal à son groupe',
      effectifs([{ ...MINEURS, marked: { label: 'Avec la carte', size: 60 } }]),
    ],
    [
      'un sous-groupe vide',
      effectifs([{ ...MINEURS, marked: { label: 'Avec la carte', size: 0 } }]),
    ],
    ['240 points, le plus grand dessin admis', effectifs(groupes(120, 120))],
    ['trois barres empilées', empilees()],
    ['une part nulle dans une barre', empilees([500, 341.4, 0])],
  ])('ERR-1 · publie %s', (_cas, presentation) => {
    expect(parseVisualPresentation(presentation)).toEqual(presentation);
  });

  it.each([
    [
      'un total qui n’est pas la somme dessinée',
      effectifs(groupes(56, 115), 200),
      'le total écrit vaut 200, les groupes en comptent 171',
    ],
    [
      'un sous-groupe plus grand que son groupe',
      effectifs([{ ...MINEURS, marked: { label: 'Avec la carte', size: 61 } }]),
      'groupe « Moins de 18 ans » : 61 marqués sur 60',
    ],
    [
      '241 points',
      effectifs(groupes(120, 121)),
      '241 points à dessiner, 240 au plus',
    ],
    [
      'une valeur négative dans une barre empilée',
      empilees([500, -341.4, 174.86]),
      'série « Intérêts » : une barre empilée n’a que des valeurs positives ou nulles',
    ],
    [
      'une série plus courte que ses étiquettes',
      empilees(INTERETS, [3172.09, 3330.69]),
      'série « Capital remboursé » : 2 valeurs pour 3 étiquettes',
    ],
  ])('ERR-1 · refuse %s et le dit', (_cas, presentation, raison) => {
    expect(refusDe(presentation)).toContain(raison);
  });

  it.each([0, 10.5, -3])(
    'ERR-1 · refuse un groupe de %p individus, à l’endroit du groupe',
    (size) => {
      expect(refusDe(effectifs(groupes(20, size)))).toMatch(
        /"groups",\s*1,\s*"size"/u,
      );
    },
  );

  it('ERR-1 · refuse une hauteur de barre écrite : elle se calcule', () => {
    const { renderer, props } = empilees();

    expect(
      refusDe({ renderer, props: { ...props, total: 3672.09 } }),
    ).toContain('Unrecognized key');
  });

  describe('avant une question dont la réponse est 171', () => {
    const base = buildCoursConforme();
    const [ouverture, , atelier, cloture] = base.ecrans;
    const DESSIN = 'B2-01-A1-02-AVANT';
    const questionDe = (solution: number) =>
      lireEcranStocke(
        buildEcranDeBrique('questionnaire', {
          screenId: atelier.id,
          titre: 'Atelier',
          proprietes: {
            regime: 'focus',
            ordre: 'fixe',
            intitule: 'Atelier',
            questions: [
              buildNumeriqueStockee({
                unite: null,
                solution,
                tolerance: { type: 'absolue', valeur: 0 },
                formePubliee: avecVirgule(solution),
              }),
            ],
          },
        }),
      );

    const fuitesDe = (
      presentation: { readonly renderer: string; readonly props: unknown },
      solution = 171,
    ) => {
      const dessin = lireEcranStocke(
        buildEcranDeBrique('fp-story', {
          screenId: DESSIN,
          dureeMinutes: 1,
          proprietes: {
            presentation: { version: 2, screenId: DESSIN, ...presentation },
          },
        }),
      );
      return fuitesDeConfidentialite(
        recomposer(base, [ouverture, dessin, questionDe(solution), cloture]),
      );
    };
    const fuitesDuDessin = (groups: readonly Groupe[], total?: number) =>
      fuitesDe(effectifs(groups, total));

    it.each([
      ['par un groupe', groupes(171, 20), undefined],
      ['par son total', groupes(56, 115), 171],
      ['par sa somme, total non écrit', groupes(56, 115), undefined],
      [
        'par le total des non-marqués',
        [
          {
            label: 'Lundi',
            size: 100,
            marked: { label: 'Avec la carte', size: 29 },
          },
          {
            label: 'Mardi',
            size: 110,
            marked: { label: 'Avec la carte', size: 10 },
          },
        ],
        undefined,
      ],
      [
        'par le reste d’un groupe',
        [
          {
            label: 'Salle',
            size: 200,
            marked: { label: 'Avec la carte', size: 29 },
          },
        ],
        undefined,
      ],
      [
        'par un sous-groupe',
        [
          {
            label: 'Salle',
            size: 200,
            marked: { label: 'Avec la carte', size: 171 },
          },
        ],
        undefined,
      ],
    ])('ERR-1 · refuse un dessin qui la donne %s', (_cas, groups, total) => {
      expect(fuitesDuDessin(groups, total)).toEqual([DESSIN]);
    });

    it('ERR-1 · refuse des barres empilées dont la hauteur donne la réponse', () => {
      const barres = (kind: string) => ({
        renderer: 'chart',
        props: {
          title: 'Annuité',
          labels: ['Année 1'],
          series: [
            { label: 'Intérêts', values: [500] },
            { label: 'Capital remboursé', values: [3172.09] },
          ],
          kind,
          description: 'Une barre par année.',
        },
      });

      expect(fuitesDe(barres('stacked'), 3672.09)).toEqual([DESSIN]);
      expect(fuitesDe(barres('bars'), 3672.09)).toEqual([]);
    });

    it('ERR-1 · accepte un dessin qui ne la donne pas', () => {
      expect(fuitesDuDessin([MINEURS, MAJEURS], 200)).toEqual([]);
    });
  });
});
