import {
  proprietesV2,
  texteDeLEcran,
} from '../../../../../../../test/helpers/formations/cours/feuille-de-cours';
import {
  ecranDuContenu,
  rangDuContenu,
} from '../../../../../../../test/helpers/formations/cours/fiche-de-cours';
import {
  arrondi,
  auCentime,
  auMillieme,
} from '../../../../../../common/domain/nombres/arrondi';
import { somme } from '../../../../../../common/domain/nombres/statistiques';
import type { ContenuDeCours } from '../../../../domain/cours/stockage/CoursStocke';
import { presentationDe } from '../../../../domain/cours/structure/Cours';
import {
  parseVisualPresentation,
  type VisualPresentation,
} from '../../../../domain/cours/structure/VisualPresentation';
import { COURS_B1_01 } from '../../b1/b1-01/b1-01.cours';
import { COURS_B1_02 } from '../../b1/b1-02/b1-02.cours';
import { COURS_B1_03 } from '../../b1/b1-03/b1-03.cours';
import { COURS_B1_04 } from '../../b1/b1-04/b1-04.cours';
import { COURS_B2_02 } from '../../b2/b2-02.cours';
import { COURS_B2_03 } from '../../b2/b2-03.cours';
import { COURS_B2_04 } from '../../b2/b2-04.cours';
import { COURS_B2_05 } from '../../b2/b2-05/b2-05.cours';
import { COURS_B2_06 } from '../../b2/b2-06/b2-06.cours';

const CLASSE = 'B1-01-A1-06-ILLUSTRATION-CLASSE';
const SALLE = 'B1-01-A2-02-ILLUSTRATION-SALLE';
const DEUX_CLASSES = 'B1-01-A2-03-ILLUSTRATION-DEUX-CLASSES';
const LOYER = 'B1-02-A2-02-ILLUSTRATION-LOYER';
const FILE = 'B1-03-A2-02-ENFANT-FILE';
const BATON = 'B1-04-A1-07-ENFANT-BATON';
const DROITE = 'B2-02-A3-02-ILLUSTRATION-DROITE';
const PREVOIR = 'B2-02-A3-02-ILLUSTRATION-PREVOIR';
const PRIME = 'B2-03-A2-02-ILLUSTRATION-NEGATION';
const NB_SI = 'B2-03-A3-03-ILLUSTRATION-QUANTIFICATEURS';
const TIRELIRE = 'B2-04-A3-03-ILLUSTRATION-TIRELIRE';
const FUTUR = 'B2-05-A1-08-ILLUSTRATION-FUTUR-PRESENT';
const ANNUITE = 'B2-05-A3-03-ILLUSTRATION-ANNUITE';
const COUT = 'B2-05-A3-04-ILLUSTRATION-COUT';
const MODELE = 'B2-06-A1-08-ILLUSTRATION-MODELE';
const SENS = 'B2-06-A2-03-ILLUSTRATION-SENS';
const MODELES = 'B2-06-A3-03-ILLUSTRATION-MODELES';
const AJUSTEMENT = 'B2-06-A3-04-ILLUSTRATION-AJUSTEMENT';

const REMPLACEMENTS = [
  [CLASSE, COURS_B1_01, 6, 'classe-alternants.webp', 'effectifs'],
  [SALLE, COURS_B1_01, 15, 'salle-de-spectacle.webp', 'effectifs'],
  [DEUX_CLASSES, COURS_B1_01, 17, 'deux-classes.webp', 'effectifs'],
  [LOYER, COURS_B1_02, 15, 'loyer-successives.webp', 'chart'],
  [FILE, COURS_B1_03, 14, 'file-rubans.webp', 'scatter'],
  [BATON, COURS_B1_04, 8, 'baton-ficelles.webp', 'scatter'],
  [DROITE, COURS_B2_02, 25, 'boutique-droite-moindres-carres.webp', 'scatter'],
  [PREVOIR, COURS_B2_02, 27, 'boutique-prevision-seuil.webp', 'scatter'],
  [PRIME, COURS_B2_03, 13, 'prime-anciennete-negation.webp', 'table'],
  [NB_SI, COURS_B2_03, 23, 'voiles-vendues-nb-si.webp', 'table'],
  [TIRELIRE, COURS_B2_04, 24, 'tirelire-boucle.webp', 'table'],
  [FUTUR, COURS_B2_05, 9, 'capitaliser-actualiser.webp', 'chart'],
  [ANNUITE, COURS_B2_05, 24, 'annuite-decomposee.webp', 'chart'],
  [COUT, COURS_B2_05, 26, 'cout-du-credit.webp', 'chart'],
  [MODELE, COURS_B2_06, 9, 'lire-a-et-k.webp', 'chart'],
  [SENS, COURS_B2_06, 20, 'le-sens-change.webp', 'courbe'],
  [MODELES, COURS_B2_06, 28, 'ajouter-ou-multiplier.webp', 'chart'],
  [AJUSTEMENT, COURS_B2_06, 30, 'la-courbe-devient-une-droite.webp', 'scatter'],
] as const;

type Dessin<R extends VisualPresentation['renderer']> = Extract<
  VisualPresentation,
  { readonly renderer: R }
>;

function dessin<R extends VisualPresentation['renderer']>(
  contenu: ContenuDeCours,
  screenId: string,
  renderer: R,
): Dessin<R> {
  const presentation = presentationDe(ecranDuContenu(contenu, screenId));
  const lue = parseVisualPresentation({
    renderer: presentation?.renderer,
    props: presentation?.props,
  });
  const estAttendue = (p: VisualPresentation): p is Dessin<R> =>
    p.renderer === renderer;
  if (!estAttendue(lue)) {
    throw new Error(
      `${screenId} montre « ${lue.renderer} », pas « ${renderer} »`,
    );
  }
  return lue;
}

interface Point {
  readonly x: number;
  readonly y: number;
}

function moindresCarres(points: readonly Point[]) {
  const mx = somme(points.map(({ x }) => x)) / points.length;
  const my = somme(points.map(({ y }) => y)) / points.length;
  const pente =
    somme(points.map(({ x, y }) => (x - mx) * (y - my))) /
    somme(points.map(({ x }) => (x - mx) ** 2));
  return { mx, my, pente, ordonnee: my - pente * mx };
}

const ecarts = (
  points: readonly Point[],
  droite: { slope: number; intercept: number } | undefined,
): number[] =>
  points.map(({ x, y }) =>
    auMillieme(y - ((droite?.slope ?? 0) * x + (droite?.intercept ?? 0))),
  );

const colonne = (
  props: { readonly rows: readonly Readonly<Record<string, string>>[] },
  cle: string,
): (string | undefined)[] => props.rows.map((ligne) => ligne[cle]);

describe('ERR-2 · chaque schéma se recalcule', () => {
  it.each(REMPLACEMENTS)(
    'ERR-2 · %s garde sa place, sans son image',
    (screenId, contenu, rang, fichier, renderer) => {
      expect(rangDuContenu(contenu, screenId)).toBe(rang - 1);
      expect(presentationDe(ecranDuContenu(contenu, screenId))).toMatchObject({
        renderer,
      });
      expect(JSON.stringify(contenu)).not.toContain(fichier);
    },
  );

  it('ERR-2 · B1-01 : 10 alternants sur 25', () => {
    const { groups, total, reading } = dessin(
      COURS_B1_01,
      CLASSE,
      'effectifs',
    ).props;

    expect(groups.map(({ size, marked }) => [size, marked?.size])).toEqual([
      [25, 10],
    ]);
    expect(total).toBe(25);
    expect(reading).toContain('40 %');
  });

  it('ERR-2 · B1-01 : 24 places gratuites parmi 60 jeunes, dans une salle de 200', () => {
    const { groups, total, reading } = dessin(
      COURS_B1_01,
      SALLE,
      'effectifs',
    ).props;
    const jeunes = 0.3 * 200;

    expect(groups.map(({ size, marked }) => [size, marked?.size])).toEqual([
      [jeunes, 0.4 * jeunes],
      [200 - jeunes, undefined],
    ]);
    expect(total).toBe(200);
    expect(reading).toContain('12 %');
  });

  it('ERR-2 · B1-01 : 34 reçus sur 50, soit 68 %', () => {
    const { groups, total, reading } = dessin(
      COURS_B1_01,
      DEUX_CLASSES,
      'effectifs',
    ).props;

    expect(groups.map(({ size, marked }) => [size, marked?.size])).toEqual([
      [20, 0.5 * 20],
      [30, 0.8 * 30],
    ]);
    expect(total).toBe(50);
    expect(reading).toContain(`${(34 / 50) * 100} %`);
  });

  it('ERR-2 · B1-02 : C = 1,32, soit + 32 %', () => {
    const { series, formula, reading } = dessin(
      COURS_B1_02,
      LOYER,
      'chart',
    ).props;

    expect(series.map(({ values }) => values)).toEqual([
      [100, auCentime(100 * 1.1), auCentime(100 * 1.1 * 1.2)],
    ]);
    expect(`${formula} ${reading}`).toContain('C = 1,32, soit + 32 %');
    expect(texteDeLEcran(COURS_B1_02, LOYER)).not.toMatch(/1,32\s*=\s*\+/u);
  });

  it('ERR-2 · B1-03 : neuf notes rangées, coupées par les rangs', () => {
    const { points } = dessin(COURS_B1_03, FILE, 'scatter').props;
    const rangees = [8, 12, 10, 15, 9, 14, 11, 18, 13].sort((a, b) => a - b);
    const reperes = [
      ['Q₁', Math.ceil(9 / 4)],
      ['Me', (9 + 1) / 2],
      ['Q₃', Math.ceil((3 * 9) / 4)],
    ] as const;

    expect(points.map(({ x, y }) => [x, y])).toEqual(
      rangees.map((note, rang) => [rang + 1, note]),
    );
    expect(
      points.flatMap(({ x, y, label }) =>
        label === undefined ? [] : [[label, x, y]],
      ),
    ).toEqual(
      reperes.map(([nom, rang]) => [
        `${nom} = ${rangees[rang - 1]}`,
        rang,
        rangees[rang - 1],
      ]),
    );
  });

  it.each([
    [
      BATON,
      COURS_B1_04,
      [
        [2, 9],
        [4, 11],
        [6, 16],
      ],
      'y = 1,75x + 5',
    ],
    [
      DROITE,
      COURS_B2_02,
      [
        [1, 4],
        [2, 5],
        [3, 9],
      ],
      'y = 2,5x + 1',
    ],
  ] as const)(
    'ERR-2 · %s : la droite des moindres carrés de ses trois points',
    (screenId, contenu, donnees, equation) => {
      const { points, line, meanPoint, reading } = dessin(
        contenu,
        screenId,
        'scatter',
      ).props;
      const { mx, my, pente, ordonnee } = moindresCarres(
        donnees.map(([x, y]) => ({ x, y })),
      );

      expect(points.map(({ x, y }) => [x, y])).toEqual(donnees);
      expect(meanPoint).toEqual({ x: mx, y: my });
      expect(line).toEqual({
        slope: pente,
        intercept: ordonnee,
        label: equation,
      });
      expect(ecarts(points, line)).toEqual([0.5, -1, 0.5]);
      expect(reading).toContain('+ 0,5, − 1 et + 0,5');
    },
  );

  it('ERR-2 · B2-02 : une seule droite porte 13,5 au rang 5 et 18,5 au rang 7', () => {
    const { points, line } = dessin(COURS_B2_02, PREVOIR, 'scatter').props;

    expect(line).toEqual({ slope: 2.5, intercept: 1, label: 'y = 2,5x + 1' });
    expect(points.map(({ x, y }) => [x, y])).toEqual([
      [1, 4],
      [2, 5],
      [3, 9],
      [5, 2.5 * 5 + 1],
      [7, 2.5 * 7 + 1],
    ]);
    expect(ecarts(points.slice(3), line)).toEqual([0, 0]);
  });

  it('ERR-2 · B2-03 : la prime s’écrit en D2, pour des salariés', () => {
    const props = dessin(COURS_B2_03, PRIME, 'table').props;
    const [salarie, anciennete, test, prime] = props.columns;

    expect(salarie?.label).toMatch(/^A · Salarié$/u);
    expect(prime?.label).toMatch(/^D · /u);
    expect(props.note).toContain('en D2 : =SI(B2>3;"Prime";"")');
    expect(colonne(props, test?.key ?? '')).toEqual(
      colonne(props, anciennete?.key ?? '').map((ans) =>
        Number(ans) > 3 ? 'VRAI' : 'FAUX',
      ),
    );
    expect(colonne(props, prime?.key ?? '')).toEqual(
      colonne(props, anciennete?.key ?? '').map((ans) =>
        Number(ans) > 3 ? 'Prime' : '(vide)',
      ),
    );
    expect(texteDeLEcran(COURS_B2_03, PRIME)).not.toContain('Client');
  });

  it('ERR-2 · B2-03 : sans guillemets, Excel refuse la saisie', () => {
    const ventes = [12, 7, 15];
    const { rows } = dessin(COURS_B2_03, NB_SI, 'table').props;

    expect(rows.map(({ formule }) => formule)).toEqual([
      '=NB.SI(B2:B4;">=10")',
      '=NB.SI(B2:B4;"<10")',
      '=NB.SI(B2:B4;>=10)',
    ]);
    expect(rows[0]?.resultat).toMatch(
      new RegExp(`^${ventes.filter((v) => v >= 10).length}\\b`, 'u'),
    );
    expect(rows[1]?.resultat).toMatch(
      new RegExp(`^${ventes.filter((v) => v < 10).length}\\b`, 'u'),
    );
    expect(rows[2]?.resultat).toBe('Excel refuse la saisie');
    expect(JSON.stringify(COURS_B2_03)).not.toMatch(
      /#VALEUR|renvoie une erreur/u,
    );
  });

  it('ERR-2 · B2-04 : trois passages, puis « Afficher n » une seule fois', () => {
    const { rows } = dessin(COURS_B2_04, TIRELIRE, 'table').props;
    const passages = [150, 170, 190, 210];

    expect(rows.slice(0, 4).map(({ n, u }) => [n, u])).toEqual(
      passages.map((euros, n) => [String(n), `${euros} €`]),
    );
    expect(rows.slice(0, 4).map(({ condition }) => condition)).toEqual(
      passages.map(
        (euros) => `${euros} < 200 : ${euros < 200 ? 'vrai' : 'faux'}`,
      ),
    );
    expect(rows).toHaveLength(5);
    expect(
      rows.map((ligne) => /Afficher n/u.test(JSON.stringify(ligne))),
    ).toEqual([false, false, false, false, true]);
  });

  it('ERR-2 · B2-05 : une somme placée aujourd’hui vaudra plus', () => {
    const { series, reading } = dessin(COURS_B2_05, FUTUR, 'chart').props;

    expect(series.map(({ values }) => values)).toEqual([
      [0, 1, 2].map((annees) => auCentime(1000 * 1.1 ** annees)),
    ]);
    expect(reading).toContain('une somme placée aujourd’hui vaudra plus');
  });

  it('ERR-2 · B2-05 : l’annuité empile intérêts et capital, 13,6 % d’intérêts la première année', () => {
    const { kind, series, reading } = dessin(
      COURS_B2_05,
      ANNUITE,
      'chart',
    ).props;
    const annuite = auCentime((10_000 * 0.05) / (1 - 1.05 ** -3));
    let capital = 10_000;
    const lignes = [1, 2, 3].map(() => {
      const interets = auCentime(capital * 0.05);
      const rembourse = auCentime(annuite - interets);
      capital = auCentime(capital - rembourse);
      return { interets, rembourse };
    });

    expect(kind).toBe('stacked');
    expect(series.map(({ values }) => values)).toEqual([
      lignes.map(({ interets }) => interets),
      lignes.map(({ rembourse }) => rembourse),
    ]);
    expect(arrondi((500 / annuite) * 100, 1)).toBeCloseTo(13.6, 5);
    expect(reading).toContain('13,6 %');
    expect(JSON.stringify(COURS_B2_05)).not.toMatch(
      /plus grande part de l’annuité/iu,
    );
  });

  it('ERR-2 · B2-05 : le crédit coûte 1 016,27 €, un centime de plus que les intérêts', () => {
    const { kind, series, reading } = dessin(COURS_B2_05, COUT, 'chart').props;
    const cout = auCentime(3 * 3672.09 - 10_000);

    expect(kind).toBe('stacked');
    expect(series.map(({ values }) => values)).toEqual([
      [10_000, 10_000],
      [0, cout],
    ]);
    expect(auCentime(500 + 341.4 + 174.86)).toBe(auCentime(cout - 0.01));
    expect(reading).toMatch(/1\s016,27 €/u);
    expect(reading).toMatch(/1\s016,26 €/u);
    expect(reading).toContain('un centime d’arrondi');
  });

  it('ERR-2 · B2-06 : k = 0,02 mène à 2 718, k = − 0,02 à 368, en x = 50', () => {
    const { labels, series } = dessin(COURS_B2_06, MODELE, 'chart').props;
    const rangs = labels.map(Number);

    expect(rangs.at(-1)).toBe(50);
    expect(series.map(({ values }) => values)).toEqual(
      [0.02, -0.02].map((k) =>
        rangs.map((x) => Math.round(1000 * Math.exp(k * x))),
      ),
    );
    expect(series.map(({ values }) => values.at(-1))).toEqual([2718, 368]);
  });

  it('ERR-2 · B2-06 : la courbe de ln coupe l’axe en 1', () => {
    const { figure, steps } = dessin(COURS_B2_06, SENS, 'courbe').props;

    expect(figure.points).toContainEqual({ x: 1, y: 0 });
    expect(figure.points.map(({ y }) => y)).toEqual(
      figure.points.map(({ x }) => auMillieme(Math.log(x))),
    );
    expect(figure.points).toContainEqual({
      x: 0.7,
      y: auMillieme(Math.log(0.7)),
    });
    expect(steps[0]?.title).toBe('La courbe coupe l’axe en 1');
    expect(JSON.stringify(steps)).toContain('n = 5');
    expect(arrondi(Math.log(0.2) / Math.log(0.7), 2)).toBeCloseTo(4.51, 5);
  });

  it('ERR-2 · B2-06 : ajouter ou multiplier, un point par entier', () => {
    const { labels, series } = dessin(COURS_B2_06, MODELES, 'chart').props;

    expect(labels).toEqual(['0', '1', '2', '3', '4', '5']);
    expect(series.map(({ values }) => values)).toEqual([
      labels.map((_, n) => 1000 - 200 * n),
      labels.map((_, n) => auCentime(1000 * 0.8 ** n)),
    ]);
  });

  it('ERR-2 · B2-06 : chaque point est tracé à ln y, 4,605 compris', () => {
    const { points, line, yRange } = dessin(
      COURS_B2_06,
      AJUSTEMENT,
      'scatter',
    ).props;
    const attendus = [100, 74, 55, 41, 30].map((y, x) => ({
      x,
      y: auMillieme(Math.log(y)),
    }));
    const { pente, ordonnee } = moindresCarres(attendus);

    expect(points.map(({ x, y }) => ({ x, y }))).toEqual(attendus);
    expect(points[0]?.y).toBeCloseTo(4.605, 5);
    expect(yRange[0]).toBeLessThan(3.4);
    expect(line).toMatchObject({
      slope: auCentime(pente),
      intercept: auCentime(ordonnee),
    });
  });

  it('ERR-2 · garde les images justes et les métaphores sans nombre', () => {
    expect(
      proprietesV2(COURS_B1_01, 'B1-01-A1-07-ILLUSTRATION-PARMI').image,
    ).toBe('/assets/cours/b1-01/v1/parmi-qui.webp');
    expect(proprietesV2(COURS_B1_03, 'B1-03-A1-06-ENFANT-TAS').image).toBe(
      '/assets/cours/b1-03/v1/bonbons-tas.webp',
    );
  });
});
