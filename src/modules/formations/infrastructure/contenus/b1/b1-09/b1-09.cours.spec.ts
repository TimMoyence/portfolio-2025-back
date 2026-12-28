import { buildCoursDuContenu } from '../../../../../../../test/factories/formations/cours/contenus-de-cours.factory';
import {
  attendreLesCalculs,
  attendreLesPiegesDesVotes,
  decrireUnCoursAAnnale,
  seriesTracees,
} from '../../../../../../../test/helpers/formations/cours/corrige/cours-a-annale';
import {
  annuite,
  coutDuCredit,
  tableauDAmortissement,
} from '../../../../../../../test/helpers/formations/cours/corrige/emprunts-de-cours';
import {
  entiers,
  euros,
} from '../../../../../../../test/helpers/formations/cours/corrige/suites-de-cours';
import * as feuille from '../../../../../../../test/helpers/formations/cours/feuille-de-cours';
import * as fiche from '../../../../../../../test/helpers/formations/cours/fiche-de-cours';
import {
  auCentime,
  auMillionieme,
} from '../../../../../../common/domain/nombres/arrondi';
import { corrigerFeuille } from '../../../../domain/cours/correction/CorrectionProduction';
import { COURS_B1_09 } from './b1-09.cours';

const NANTES = { capital: 30000, taux: 0.05 };
const SALARIE = { capital: 3600, taux: 0.005 };
const LE_MANS = { depart: 20000, taux: 0.04, annuite: 4500, du: 12452 };
const SAVOL = { capital: 120000, taux: 0.03, essai: 26500, duree: 5 };

const ANGERS = tableauDAmortissement(18000, 0.04, 4958.82, 4, auMillionieme);
const VELO = tableauDAmortissement(2000, 0.1, 1152.38, 2, auCentime);
const GRAPHE = tableauDAmortissement(4641, 0.1, 1464.1, 4, auCentime);
const DU_DE_L_ANNEE_5 = 24194.94;
const INTERETS_DE_L_ANNEE_5 = auCentime(DU_DE_L_ANNEE_5 * SAVOL.taux);
const AMORTI_DE_L_ANNEE_5 = auCentime(SAVOL.essai - INTERETS_DE_L_ANNEE_5);
const ANNUITE_DE_SAVOL = Math.round(
  annuite(SAVOL.capital, SAVOL.taux, SAVOL.duree),
);

const interetsDuMans = LE_MANS.du * LE_MANS.taux;
const amortiDuMans = LE_MANS.annuite - interetsDuMans;
const amortiSurLeDepart = LE_MANS.annuite - LE_MANS.depart * LE_MANS.taux;

const ENONCE = [
  'BTS Comptabilité et gestion, Métropole, 9 mai 2017, exercice 2, partie A : énoncé officiel.',
  'Dans les questions, les phrases entre guillemets sont celles du sujet ; le reste est ajouté par le cours.',
  'L’entreprise SAVOL, spécialisée dans la fabrication de drones, souhaite ouvrir une nouvelle chaîne de production afin de commercialiser un nouveau produit. Pour financer cet investissement, elle décide d’emprunter 120 000 € auprès d’un établissement financier.',
  'L’emprunt, au taux annuel de 3 %, sera remboursé en 5 annuités constantes.',
  'L’entreprise établit un tableau d’amortissement en essayant une annuité de 26 500 €. Ce tableau, fourni sur le document réponse à rendre avec la copie, est dressé en calculant pour chaque année :',
  'l’intérêt : capital en début d’année × taux d’intérêt',
  'l’amortissement : annuité − intérêts',
  'le capital en fin d’année : capital en début d’année − amortissement.',
  'A Année | B Capital restant dû en début d’année | C Intérêts de l’année | D Amortissement du capital | E Annuité constante | F Capital restant dû en fin d’année',
  'Année 1 | 120 000,00 | 3 600,00 | 22 900,00 | 26 500,00 | 97 100,00',
  'Année 2 | 97 100,00 | 2 913,00 | 23 587,00 | 26 500,00 | 73 513,00',
  'Année 3 | 73 513,00 | 2 205,39 | 24 294,61 | 26 500,00 | 49 218,40',
  'Année 4 | 49 218,40 | 1 476,55 | 25 023,45 | 26 500,00 | 24 194,94',
  '1. « Donner la formule saisie en cellule C4, puis recopiée vers le bas, pour calculer les intérêts de l’année. »',
  '2. « Donner la formule saisie en cellule D4, puis recopiée vers le bas, pour calculer l’amortissement. »',
  '3. « Donner la formule saisie en cellule F4, puis recopiée vers le bas, pour calculer le capital restant dû en fin d’année. »',
  '4. « Dans le tableau donné sur le document réponse à rendre avec la copie, compléter la dernière ligne correspondant à l’année 5. »',
  '5. « D’après le tableau d’amortissement précédemment complété, l’annuité doit-elle être inférieure ou supérieure à 26 500 € ? Justifier la réponse. »',
  '6. « On rappelle la formule de calcul d’une annuité a constante : a = C × t ÷ (1 − (1 + t)⁻ⁿ) où C est le montant emprunté, t le taux annuel et n le nombre d’annuités. »',
  'a. « Calculer l’annuité constante, arrondie à l’euro, permettant de rembourser le capital de 120 000 € emprunté sur 5 ans. »',
  'b. « En déduire le coût total du crédit avec cette nouvelle annuité. »',
];

const DONNEES_DES_ECRANS = {
  'B1-09-A1-02-MISSION': '30 000 € | 5 % | 4 | 7 500 €',
  'B1-09-A2-04-EXEMPLE': '10 000 € | 4 % | 3',
  'B1-09-A2-05-EXERCICE': '30 000 € | 5 % | 4 | 6',
  'B1-09-A2-06-CAS-NEUF': '3 600 € | 0,5 % | 1 | 2',
  'B1-09-A3-04-EXEMPLE': '2 000 € | 10 % | 2 | 1 152,38 €',
  'B1-09-A3-05-EXERCICE': '18 000 € | 4 % | 4 | 4 958,82 €',
  'B1-09-A3-06-CAS-NEUF': '20 000 € | 4 % | 4 500 € | 3 | 12 452 €',
  'B1-09-A4-04-EXEMPLE': '8 000 € | 5 | 1 847,80 €',
  'B1-09-A4-05-EXERCICE': '30 000 € | 4 | 8 600 € | 6 | 6 050 €',
};

const VOTE_DE_LA_DETTE =
  'On avait emprunté 2 000 € à 10 % par an, avec une annuité de 500 €. On ne doit plus que 1 700 €.';

const JUGEMENTS = {
  'b1-09-a2-vote-parts': `Plus de ${1200 / 3} €`,
  'b1-09-a2-vote-contenu': 'Des intérêts et une part de la dette',
  'b1-09-a2-calcul': '30 000 × 0,05 ÷ (1 − 1,05⁻⁴)',
  'b1-09-a2-neuf-formule': '=B1*B2/(1-(1+B2)^(-B3))',
  'b1-09-a3-vote-baisse': `${450 - 1000 * 0.1} €`,
  'b1-09-a3-vote-interets': `${1700 * 0.1} €`,
  'b1-09-a4-vote-cout': `${coutDuCredit(1000, 232, 5)} €`,
  'b1-09-a4-vote-interets': `${90 + 60 + 30} €`,
  'b1-09-a4-choix': 'Elle paie moins chaque année et plus en tout',
  'b1-09-a4-annale-interets': '=B4*$C$1',
  'b1-09-a4-annale-amortissement': '=E4-C4',
  'b1-09-a4-annale-reste': '=B4-D4',
  'b1-09-a4-annale-essai': 'Inférieure',
  'b1-09-r-calcul': '5 000 × 0,03 ÷ (1 − 1,03⁻⁴)',
  'b1-09-r-puissance': '1 ÷ (1 + t)ⁿ',
  'b1-09-r-ordre': `Plus de ${entiers(6000 / 3)} €`,
  'b1-09-r-interets': `${8000 * 0.06} €`,
  'b1-09-r-amortissement': `${entiers(1700 - 260)} €`,
  'b1-09-r-interets-baissent': 'Ils baissent',
  'b1-09-r-capital-augmente': 'Il augmente',
  'b1-09-r-solde': 'Zéro, aux arrondis près',
  'b1-09-r-cout': `${coutDuCredit(5000, 700, 8)} €`,
  'b1-09-r-somme': `${125 + 85 + 45} €`,
  'b1-09-r-duree': 'L’annuité baisse et le coût augmente',
  'b1-09-r-figer': '=B7*$K$1',
} as const;

const auMemeTaux = (capital: number, taux: number, nombre: number): number =>
  (capital * taux) / (1 - (1 - taux) ** nombre);

const versements = (
  { capital, taux }: { readonly capital: number; readonly taux: number },
  nombre: number,
  erreur: number,
): number[] =>
  [annuite(capital, taux, nombre), capital / nombre, erreur].map(auCentime);

const couts = (versement: number, nombre: number): number[] => [
  coutDuCredit(NANTES.capital, versement, nombre),
  nombre * versement,
  versement - NANTES.capital / nombre,
];

describe('B109-1 · le cours se recalcule', () => {
  decrireUnCoursAAnnale(COURS_B1_09, {
    enonce: ENONCE,
    donnees: DONNEES_DES_ECRANS,
    jugements: JUGEMENTS,
    numeriques: {
      'b1-09-a2-quatre': versements(
        NANTES,
        4,
        auMemeTaux(NANTES.capital, NANTES.taux, 4),
      ),
      'b1-09-a2-six': versements(
        NANTES,
        6,
        auMemeTaux(NANTES.capital, NANTES.taux, 6),
      ),
      'b1-09-a2-neuf-un-an': versements(
        SALARIE,
        12,
        annuite(SALARIE.capital, SALARIE.taux, 1),
      ),
      'b1-09-a2-neuf-deux-ans': versements(
        SALARIE,
        24,
        annuite(SALARIE.capital, SALARIE.taux, 2),
      ),
      'b1-09-a3-neuf-interets': [
        interetsDuMans,
        LE_MANS.depart * LE_MANS.taux,
        LE_MANS.annuite * LE_MANS.taux,
      ].map(auCentime),
      'b1-09-a3-neuf-amortissement': [
        amortiDuMans,
        LE_MANS.annuite,
        amortiSurLeDepart,
      ].map(auCentime),
      'b1-09-a3-neuf-reste': [
        LE_MANS.du - amortiDuMans,
        LE_MANS.du - LE_MANS.annuite,
        LE_MANS.du - amortiSurLeDepart,
      ].map(auCentime),
      'b1-09-a4-cout-a': couts(8600, 4),
      'b1-09-a4-cout-b': couts(6050, 6),
      'b1-09-a4-annale-c8': [
        INTERETS_DE_L_ANNEE_5,
        SAVOL.capital * SAVOL.taux,
        SAVOL.essai * SAVOL.taux,
      ],
      'b1-09-a4-annale-d8': [
        AMORTI_DE_L_ANNEE_5,
        SAVOL.essai,
        SAVOL.essai - SAVOL.capital * SAVOL.taux,
      ],
      'b1-09-a4-annale-f8': [
        DU_DE_L_ANNEE_5 - AMORTI_DE_L_ANNEE_5,
        DU_DE_L_ANNEE_5 - SAVOL.essai,
        AMORTI_DE_L_ANNEE_5 - DU_DE_L_ANNEE_5,
      ].map(auCentime),
      'b1-09-a4-annale-annuite': [
        ANNUITE_DE_SAVOL,
        SAVOL.capital / SAVOL.duree,
        Math.round(auMemeTaux(SAVOL.capital, SAVOL.taux, SAVOL.duree)),
      ],
      'b1-09-a4-annale-cout': [
        coutDuCredit(SAVOL.capital, ANNUITE_DE_SAVOL, SAVOL.duree),
        SAVOL.duree * ANNUITE_DE_SAVOL,
        ANNUITE_DE_SAVOL - SAVOL.capital / SAVOL.duree,
      ],
    },
  });

  it('recopie le tableau du sujet, à un centime près sur chaque ligne', () => {
    const lignes = tableauDAmortissement(
      SAVOL.capital,
      SAVOL.taux,
      SAVOL.essai,
      4,
      (valeur) => valeur,
    );
    const annonces = ENONCE.filter((ligne) => /^Année \d/u.test(ligne)).map(
      (ligne) =>
        ligne
          .split(' | ')
          .slice(1)
          .map((nombre) =>
            Number(nombre.replace(/\s/gu, '').replace(',', '.')),
          ),
    );

    expect(annonces).toHaveLength(4);
    lignes.forEach(({ capital, interets, amortissement }, rang) =>
      [
        capital,
        interets,
        amortissement,
        SAVOL.essai,
        capital - amortissement,
      ].forEach((valeur, colonne) =>
        expect(Math.abs(annonces[rang][colonne] - valeur)).toBeLessThanOrEqual(
          0.0101,
        ),
      ),
    );
  });

  it('recalcule le tableau d’Angers, qui solde la dette, et reconnaît la feuille juste', () => {
    const corrige = fiche.corrigeDeFeuille(
      buildCoursDuContenu(COURS_B1_09),
      'b1-09-a3-tableur-emprunt',
    );
    const derniere = ANGERS[3];

    fiche.attendreLaFeuille(
      corrige,
      Object.fromEntries<readonly number[]>(
        ANGERS.flatMap<[string, number[]]>(
          ({ capital, interets, amortissement }, rang) => [
            [
              `C${rang + 2}`,
              rang === 0
                ? [interets, auMillionieme(4958.82 * 0.04)]
                : [interets, 18000 * 0.04, 0],
            ],
            [`D${rang + 2}`, [amortissement, 4958.82]],
            [
              `F${rang + 2}`,
              [
                auMillionieme(capital - amortissement),
                auMillionieme(capital - 4958.82),
              ],
            ],
            ...(rang === 0
              ? []
              : ([[`B${rang + 2}`, [capital]]] satisfies [string, number[]][])),
          ],
        ),
      ),
    );
    expect(Math.abs(derniere.capital - derniere.amortissement)).toBeLessThan(
      0.01,
    );
    expect(
      corrigerFeuille(corrige, {
        ...feuille.recopier('=B2*$H$1', 'C', 2, 5),
        ...feuille.recopier('=E2-C2', 'D', 2, 5),
        ...feuille.recopier('=B2-D2', 'F', 2, 5),
        ...feuille.recopier('=F2', 'B', 3, 5),
      }).score,
    ).toBe(1);
  });

  it('ne donne pas dans le second vote la réponse du premier, et relance chaque erreur sur sa leçon', () => {
    const confusionsDe = (id: string) =>
      fiche
        .votesDuContenu(COURS_B1_09)
        .filter((vote) => vote.id === id)
        .flatMap(({ options }) => options.map(({ confusion }) => confusion));
    const amortissement = 'annuite-confondue-avec-amortissement';

    expect(VOTE_DE_LA_DETTE).not.toMatch(/650 €|1 000 €/u);
    ['b1-09-a2-vote-contenu', 'b1-09-a3-vote-baisse'].forEach((id) =>
      expect(new Set(confusionsDe(id))).toEqual(new Set([null, amortissement])),
    );
    expect(new Set(confusionsDe('b1-09-r-puissance'))).toEqual(
      new Set([null, 'reciproque-meme-taux']),
    );
    expect(COURS_B1_09.remediations).toMatchObject({
      'nombre-de-termes-decale': 'B1-09-A4-03-COURS',
      'bases-incompatibles': 'B1-09-A2-03-COURS',
      'reciproque-meme-taux': 'B1-09-A2-03-COURS',
    });
  });

  it.each([
    ['b1-09-a3-vote-interets', 2000, 0.1, 500, 1700],
    ['b1-09-r-interets', 9000, 0.06, 1540, 8000],
    [
      'b1-09-a3-neuf-reste',
      LE_MANS.depart,
      LE_MANS.taux,
      LE_MANS.annuite,
      LE_MANS.du,
    ],
  ])(
    '%s : le capital restant dû est une ligne du tableau de son emprunt',
    (_question, capital, taux, versement, du) => {
      expect(
        tableauDAmortissement(capital, taux, versement, 4, auCentime).map(
          (ligne) => ligne.capital,
        ),
      ).toContain(du);
    },
  );

  it('recalcule les mauvaises réponses chiffrées des votes depuis leur erreur', () => {
    const attendus: Record<string, readonly string[]> = {
      'b1-09-a3-vote-baisse': ['450 €', `${1000 * 0.1} €`],
      'b1-09-a3-vote-interets': [`${2000 * 0.1} €`, `${500 * 0.1} €`],
      'b1-09-a4-vote-cout': [`${entiers(5 * 232)} €`, `${232 - 1000 / 5} €`],
      'b1-09-a4-vote-interets': ['30 €', `${90 + 60} €`],
      'b1-09-r-interets': [`${9000 * 0.06} €`, `${euros(1540 * 0.06)} €`],
      'b1-09-r-amortissement': ['1 700 €', `${entiers(1700 + 260)} €`],
      'b1-09-r-cout': [`${entiers(8 * 700)} €`, `${700 - 5000 / 8} €`],
      'b1-09-r-somme': ['45 €', `${125 + 85} €`],
    };
    attendreLesPiegesDesVotes(COURS_B1_09, attendus);
  });

  it('recalcule les exemples, les corrections et les notes que les égalités ne lisent pas', () => {
    attendreLesCalculs(COURS_B1_09, [
      `≈ ${euros(annuite(10000, 0.04, 3))}`,
      `≈ ${euros(annuite(30000, 0.05, 4))}`,
      `≈ ${euros(annuite(30000, 0.05, 6))}`,
      `≈ ${euros(annuite(3600, 0.005, 12))}`,
      `≈ ${euros(annuite(3600, 0.005, 24))}`,
      `≈ ${euros(annuite(120000, 0.03, 5))}, soit ${entiers(ANNUITE_DE_SAVOL)} €`,
      `2 annuités de ${euros(annuite(2000, 0.1, 2))} €`,
      `4 annuités de ${euros(annuite(18000, 0.04, 4))} €`,
      `5 annuités de ${euros(annuite(8000, 0.05, 5))} €`,
      `= ${euros(VELO[0].amortissement)}`,
      `≈ ${euros(VELO[1].interets)}`,
      `= ${euros(VELO[1].amortissement)}`,
      `la dette ne baisse que de ${euros(ANGERS[0].amortissement)} €`,
      `environ ${entiers(annuite(10000, 0.05, 5))} € sur 5 ans, ${entiers(annuite(10000, 0.05, 20))} € sur 20 ans`,
      `le crédit coûte ${entiers(coutDuCredit(120000, ANNUITE_DE_SAVOL, 5))} € à SAVOL`,
      `a payé ${euros(AMORTI_DE_L_ANNEE_5 - DU_DE_L_ANNEE_5)} € de trop`,
    ]);
    expect(VELO[1].capital).toBe(VELO[1].amortissement);
  });

  it('dessine les valeurs que ses légendes annoncent', () => {
    const seriesDe = (screenId: string) => seriesTracees(COURS_B1_09, screenId);
    const actuelles = [1, 2, 3, 4].map((annee) =>
      auCentime(1464.1 / 1.1 ** annee),
    );

    expect(seriesDe('B1-09-A2-02-GRAPHE-PAIEMENTS')).toEqual([
      actuelles.map(() => 1464.1),
      actuelles,
    ]);
    expect(actuelles.reduce((somme, valeur) => somme + valeur, 0)).toBe(4641);
    expect(seriesDe('B1-09-A3-02-GRAPHE-PARTS')).toEqual([
      GRAPHE.map(({ amortissement }) => amortissement),
      GRAPHE.map(({ interets }) => interets),
    ]);
    expect(seriesDe('B1-09-A4-02-GRAPHE-DUREES')).toEqual([
      [5, 10, 15, 20].map((duree) =>
        Math.round(coutDuCredit(10000, annuite(10000, 0.05, duree), duree)),
      ),
    ]);
  });
});
