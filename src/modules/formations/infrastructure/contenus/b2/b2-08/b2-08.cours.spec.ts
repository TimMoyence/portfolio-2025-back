import { COURS_B2_08 } from './b2-08.cours';
import { buildCoursDuContenu } from '../../../../../../../test/factories/formations/cours/contenus-de-cours.factory';
import * as fiche from '../../../../../../../test/helpers/formations/cours/fiche-de-cours';
import * as feuille from '../../../../../../../test/helpers/formations/cours/feuille-de-cours';
import * as lecture from '../../../../../../../test/helpers/formations/cours/lecture-de-cours';
import * as recit from '../../../../../../../test/helpers/formations/cours/recit-en-images';
import { nombreSansArrondi } from '../../../../../../common/domain/nombres/ecriture-francaise';
import { corrigerFeuille } from '../../../../domain/cours/correction/CorrectionProduction';
import { projeterCatalogue } from '../../../../domain/cours/diffusion/Diffusion';
import { ECHANTILLONS_D_UNE_COURBE } from '../../../../domain/cours/evaluation/TraceServi';
import { evaluerExpression } from '../../../../domain/cours/formule/Formule';

const COURS = buildCoursDuContenu(COURS_B2_08);

const cout = (q: number): number => q ** 3 - 6 * q ** 2 + 20 * q + 100;
const coutMarginal = (q: number): number => 3 * q ** 2 - 12 * q + 20;
const coutMoyen = (q: number): number => cout(q) / q;

const abonnes = (t: number): number => 3000 / (1 + 29 * Math.exp(-0.5 * t));
const SEUIL_D_ABONNES = 2800;
const MOIS_DE_LA_FEUILLE = Array.from(
  { length: 11 },
  (_, rang) => (115 + rang) / 10,
);

const coutDExemple = (q: number): number =>
  q ** 3 / 12 - 1.5 * q ** 2 + 20 * q + 72;

fiche.decrireLaFicheDuCours('B2-08', COURS, {
  gabarit: 'v4',
  ecrans: 28,
  dureeMinutes: 135,
  minutesParActe: [13, 37, 35, 42, 8, 0],
  rythme: { expositionContinueMax: 5, interactives: 114, exposition: 21 },
  ateliersNotes: [
    'A2-06 (12)',
    'A2-07 (10)',
    'A3-05 (10)',
    'A3-07 (10)',
    'A4-05 (10)',
    'A4-07 (10)',
  ],
  noteesParType: [8, 13, 0, 1, 0],
  enigmes: 0,
  rappels: 12,
  remediations: 15,
  options: 28,
  catalogue: [
    'A1-01',
    'A1-02',
    'A1-05',
    'A2-02',
    'A2-03',
    'A2-04',
    'A3-02',
    'A3-03',
    'A3-06',
    'A4-02',
    'A4-03',
    'A5-02',
  ],
  corrigesSurPlace: [
    'B2-08-A2-06-EXERCICE',
    'B2-08-A2-07-CAS-NEUF',
    'B2-08-A3-05-EXERCICE',
    'B2-08-A3-07-CAS-NEUF',
    'B2-08-A4-05-EXERCICE',
    'B2-08-A4-06-TABLEUR',
    'B2-08-A4-07-CAS-NEUF',
  ],
});

describe('B2-08 — les images et le catalogue', () => {
  it('IMG-02 · décrit chaque image pour qui ne la voit pas', () => {
    expect(recit.imagesMalDecrites(COURS, COURS_B2_08)).toEqual([]);
  });

  it('IMG-02 · n’écrit au catalogue aucune réponse ni aucun piège à trois chiffres d’un exercice', () => {
    expect(
      recit.reponsesAuCatalogue(
        COURS,
        fiche.corrigeDeFeuille(COURS, 'b2-08-a4-tableur-balayage').attendus,
      ),
    ).toEqual([]);
  });
});

describe('B2-08 — chaque notion s’ouvre sur sa réflexion et ses écrans', () => {
  it('B208-03 · fait lire une sortie de calcul formel et la confronter au calcul à la main', () => {
    const exercice = feuille.texteDeLEcran(COURS_B2_08, 'B2-08-A2-07-CAS-NEUF');

    expect(exercice).toContain('Un logiciel de calcul formel affiche');
    expect(exercice).toContain('−(x − 1)²e^(−x)');
    expect(feuille.texteDeLEcran(COURS_B2_08, 'B2-08-A2-04-COURS')).toContain(
      'sans vérifier une valeur',
    );
  });

  it('B208-04 · lit le coût marginal comme C′(q) et le prix d’équilibre où l’offre égale la demande', () => {
    const couts = feuille.texteDeLEcran(COURS_B2_08, 'B2-08-A3-03-COURS');
    const marche = feuille.texteDeLEcran(COURS_B2_08, 'B2-08-A3-03-COURS');

    expect(couts).toContain('Cm(q) ≈ C′(q)');
    expect(couts).toContain('CM(q) = C(q) ÷ q');
    expect(marche).toContain('R(p) = p × D(p)');
    expect(marche).toContain('D(p) = O(p)');
  });

  it('B208-05 · cherche le nombre de solutions de f(x) = k par les variations, puis balaie et coupe en deux sur le modèle A / (1 + a e^(−bt))', () => {
    const lecon = feuille.texteDeLEcran(COURS_B2_08, 'B2-08-A4-03-COURS');

    expect(lecon).toContain('strictement');
    expect(lecon).toContain('balayage');
    expect(lecon).toContain('dichotomie');
    expect(
      feuille.texteDeLEcran(COURS_B2_08, 'B2-08-A4-05-EXERCICE'),
    ).toContain('3 000 / (1 + 29e^(−0,5t))');
  });
});

describe('B2-08 — recalcul des corrigés depuis les seuls paramètres', () => {
  it('B208-06 · trouve le minimum du coût moyen là où il égale le coût marginal', () => {
    expect(coutMoyen(5)).toBe(coutMarginal(5));
    expect(coutDExemple(12) / 12).toBe(12 ** 2 / 4 - 3 * 12 + 20);
  });
});

describe('B2-08 — la feuille de balayage corrigée par le moteur de formules', () => {
  const FORMULE = '=3000/(1+29*EXP(-0,5*A2))';

  it('B208-05 · reconnaît juste N(t) recopié de 11,5 à 12,5 mois au pas de 0,1, la valeur 2 800 franchie entre 12 et 12,1', () => {
    const corrige = fiche.corrigeDeFeuille(COURS, 'b2-08-a4-tableur-balayage');

    fiche.attendreLaFeuille(
      corrige,
      feuille.attendusDeColonne('B', 2, MOIS_DE_LA_FEUILLE, (mois) => [
        abonnes(mois),
        3000 / (1 + 29 * Math.exp(0.5 * mois)),
      ]),
    );
    expect(
      corrigerFeuille(corrige, feuille.recopier(FORMULE, 'B', 2, 12)).score,
    ).toBe(1);
    expect(abonnes(12)).toBeLessThan(SEUIL_D_ABONNES);
    expect(abonnes(12.1)).toBeGreaterThan(SEUIL_D_ABONNES);
  });

  it('B208-05 · nomme le signe de l’exposant perdu dans toute la colonne', () => {
    const corrige = fiche.corrigeDeFeuille(COURS, 'b2-08-a4-tableur-balayage');

    expect(
      feuille.confusionsDe(
        corrige,
        feuille.recopier('=3000/(1+29*EXP(0,5*A2))', 'B', 2, 12),
        'B',
      ),
    ).toEqual(MOIS_DE_LA_FEUILLE.map(() => 'signe-de-k-ignore'));
  });
});

type TraceDuCours = Extract<
  (typeof COURS_B2_08.ecrans)[number],
  { brique: 'fp-plot' }
>;

const traces = (): TraceDuCours[] =>
  COURS_B2_08.ecrans.flatMap((ecran) =>
    ecran.brique === 'fp-plot' ? [ecran] : [],
  );

const trace = (screenId: string): TraceDuCours['proprietes'] => {
  const ecran = traces().find((candidat) => candidat.screenId === screenId);
  if (ecran === undefined) {
    throw new Error(`aucun tracé ${screenId}`);
  }
  return ecran.proprietes;
};

const PAS_DE_RECHERCHE_DES_RENCONTRES = 4800;

function rencontresAvecLaDroite(screenId: string): Map<number, number> {
  const { abscisse, parametres, series } = trace(screenId);
  const [curseur] = parametres;
  const [courbe] = series;
  const largeur =
    (abscisse.max - abscisse.min) / PAS_DE_RECHERCHE_DES_RENCONTRES;
  const positions = Array.from(
    { length: Math.round((curseur.max - curseur.min) / curseur.pas) + 1 },
    (_, rang) => curseur.min + rang * curseur.pas,
  );
  return new Map(
    positions.map((k) => {
      const ecarts = Array.from(
        { length: PAS_DE_RECHERCHE_DES_RENCONTRES + 1 },
        (_, rang) =>
          Math.sign(
            (evaluerExpression(courbe.calcul, {
              x: abscisse.min + rang * largeur,
            }).valeur ?? Number.NaN) - k,
          ),
      );
      const rencontres = ecarts.filter(
        (signe, rang) =>
          signe === 0 || (rang > 0 && signe * ecarts[rang - 1] === -1),
      ).length;
      return [k, rencontres];
    }),
  );
}

describe('B2-08 — les graphiques tracent les exemples du cours, jamais un exercice', () => {
  it('B208-04 · sert les trois graphiques au catalogue, sans référence, le livret imprimant le réglage par défaut', () => {
    expect(traces().map((ecran) => [ecran.screenId, ecran.diffusion])).toEqual([
      ['B2-08-A3-02-GRAPHE-COUT-MOYEN', 'catalogue'],
      ['B2-08-A3-06-GRAPHE-MARCHE', 'catalogue'],
      ['B2-08-A4-02-GRAPHE-DROITE-K', 'catalogue'],
    ]);
    expect(traces().filter((ecran) => 'reference' in ecran.proprietes)).toEqual(
      [],
    );
  });

  it('CONF-01 · ne sert dans aucun graphique un nombre égal, au centième, à une réponse ou à un piège d’exercice', () => {
    const corrige = fiche.corrigeDeFeuille(COURS, 'b2-08-a4-tableur-balayage');
    const notees = recit.reponsesEtPiegesNotables(COURS, corrige.attendus);
    const servis = projeterCatalogue(COURS).ecrans.filter((ecran) =>
      ecran.id.includes('-GRAPHE-'),
    );

    expect(servis).toHaveLength(3);
    expect(recit.nombresServisEgauxAuCentieme(servis, notees)).toEqual([]);
  });

  it('PLOT-01 · pose chaque position d’un curseur d’abscisse sur un jalon d’un axe long d’un multiple de 24', () => {
    const horsJalon = traces().flatMap(({ screenId, proprietes }) => {
      const { min, max } = proprietes.abscisse;
      const ecart = (max - min) / ECHANTILLONS_D_UNE_COURBE;
      const axe = max - min;
      return [
        ...(axe % ECHANTILLONS_D_UNE_COURBE === 0
          ? []
          : [`${screenId} : axe de ${axe}`]),
        ...proprietes.parametres
          .filter(({ cle }) => cle !== 'k')
          .flatMap(({ cle, min: debut, max: fin, pas }) =>
            Array.from(
              { length: Math.round((fin - debut) / pas) + 1 },
              (_, rang) => debut + rang * pas,
            )
              .filter((position) => {
                const jalon = (position - min) / ecart;
                return Math.abs(jalon - Math.round(jalon)) > 1e-9;
              })
              .map((position) => `${screenId} : ${cle} = ${position}`),
          ),
      ];
    });

    expect(horsJalon).toEqual([]);
  });

  it('PLOT-01 · croise coût moyen et coût marginal là où le coût moyen est le plus bas', () => {
    const [moyen, marginal] = trace('B2-08-A3-02-GRAPHE-COUT-MOYEN').series.map(
      ({ calcul }) =>
        (q: number): number =>
          evaluerExpression(calcul, { x: q }).valeur ?? Number.NaN,
    );
    const productions = Array.from({ length: 25 }, (_, rang) => rang + 1);
    const plusBas = Math.min(...productions.map(moyen));

    expect(productions.filter((q) => moyen(q) === plusBas)).toEqual([15]);
    expect(marginal(15)).toBeCloseTo(moyen(15), 9);
  });

  it('PLOT-01 · nomme dans chaque description le nombre que l’élève lit et où il le lit', () => {
    expect(trace('B2-08-A3-06-GRAPHE-MARCHE').description).toContain('17,33 €');
    expect(trace('B2-08-A4-02-GRAPHE-DROITE-K').description).toContain('73,58');
  });

  it('PLOT-01 · B208-05 · fait voir, à chaque position servie de k, deux rencontres sous le sommet ou aucune au-dessus, comme l’annonce la description', () => {
    const rencontres = [
      ...rencontresAvecLaDroite('B2-08-A4-02-GRAPHE-DROITE-K').values(),
    ];

    expect(rencontres.filter((nombre) => nombre !== 0 && nombre !== 2)).toEqual(
      [],
    );
    expect(new Set(rencontres)).toEqual(new Set([0, 2]));
    const {
      description,
      parametres: [curseur],
    } = trace('B2-08-A4-02-GRAPHE-DROITE-K');
    expect(description).not.toContain('au sommet, une seule');
    expect(description).toContain(
      `de ${nombreSansArrondi(curseur.min)} à ${nombreSansArrondi(curseur.max)}`,
    );
  });
});

describe('B2-08 — retours de relecture', () => {
  it('ne parle ni de limite ni d’asymptote, hors programme', () => {
    expect(JSON.stringify(COURS_B2_08)).toContain('dérivée');
    expect(lecture.motsHorsProgramme(COURS_B2_08)).toEqual([]);
  });

  it('écrit la dérivée avec le signe prime, jamais avec une apostrophe droite', () => {
    const texte = JSON.stringify(COURS_B2_08);

    expect(texte).toContain('C′(q)');
    expect(texte).not.toMatch(/[fghCRNuv]'\(/u);
  });
});
