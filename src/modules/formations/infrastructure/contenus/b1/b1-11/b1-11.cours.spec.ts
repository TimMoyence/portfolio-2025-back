import {
  attendreLaColline,
  attendreLesCalculs,
  attendreLesPiegesDesVotes,
  decrireUnCoursAAnnale,
  seriesTracees,
} from '../../../../../../../test/helpers/formations/cours/corrige/cours-a-annale';
import { attendreLesRelances } from '../../../../../../../test/helpers/formations/cours/corrige/relances-de-cours';
import {
  correlation,
  droiteDesMoindresCarres,
  sommetDe,
  valeurEn,
  type Trinome,
} from '../../../../../../../test/helpers/formations/cours/corrige/fonctions-de-cours';
import {
  enFrancais,
  entiers,
  euros,
} from '../../../../../../../test/helpers/formations/cours/corrige/suites-de-cours';
import { proprietesV2 } from '../../../../../../../test/helpers/formations/cours/feuille-de-cours';
import {
  arrondi,
  auCentime,
} from '../../../../../../common/domain/nombres/arrondi';
import { COURS_B1_11 } from './b1-11.cours';

interface Exponentielle {
  readonly a: number;
  readonly k: number;
}

const valeur = ({ a, k }: Exponentielle, x: number): number =>
  a * Math.exp(k * x);
const lueCommeProduit = ({ a, k }: Exponentielle, x: number): number =>
  a * Math.E * k * x;
const tauxEnPourCent = ({ k }: Exponentielle): number =>
  100 * (Math.exp(k) - 1);
const atteint = ({ a, k }: Exponentielle, seuil: number): number =>
  Math.log(seuil / a) / k;
const auMillieme = (nombre: number): number => arrondi(nombre, 3);
const auDixieme = (nombre: number): number => arrondi(nombre, 1);

const TOURS: Trinome = [-3, 30, 40];
const JOUEURS: Trinome = [-4, 52, 70];
const CARTE: Trinome = [0.2, -9.6, 180];
const penteEn = ([a, b]: Trinome, x: number): number => 2 * a * x + b;

const LE_MANS: Exponentielle = { a: 500, k: 0.06 };
const NANTES: Exponentielle = { a: 400, k: 0.08 };
const MACHINE: Exponentielle = { a: 12000, k: -0.25 };
const RENNES: Exponentielle = { a: 300, k: 0.05 };
const ANGERS: Exponentielle = { a: 250, k: 0.03 };
const Z_DE_LAVAL = 0.2 * 10 + 4.6;

const RANGS = [0, 1, 2, 3, 4];
const NAISSANCES = [530, 645, 905, 1100, 1695];
const Z = NAISSANCES.map((y) => auMillieme(Math.log(y)));
const DROITE = droiteDesMoindresCarres(RANGS, Z);
const DROITE_INVERSEE = droiteDesMoindresCarres(Z, RANGS);
const zDuModele = (rang: number): number => 0.29 * rang + 6.23;

const ENONCE = [
  'BTS Comptabilité et gestion, Polynésie, 15 mai 2023, exercice 2, partie B : énoncé officiel.',
  'Dans les questions, les phrases entre guillemets sont celles du sujet ; le reste est ajouté par le cours.',
  'Le nombre de naissances dans le parc animalier depuis 2017 est donné dans le tableau ci-dessous :',
  `Rang de l’année, xᵢ | ${RANGS.join(' | ')}`,
  'Nombre de naissances, yᵢ | 530 | 645 | 905 | 1 100 | 1 695',
  `Le coefficient de corrélation linéaire de cette série statistique (xᵢ ; yᵢ), arrondi à 0,001 près, est de ${enFrancais(correlation(RANGS, NAISSANCES), 3)}.`,
  'On effectue le changement de variable zᵢ = ln y.',
  'Les deux tableaux du sujet sont réunis en un seul.',
  `zᵢ = ln yᵢ | ${enFrancais(Z[0], 3)} | … | ${enFrancais(Z[2], 3)} | ${enFrancais(Z[3], 3)} | …`,
  '1. « Calculer les valeurs de zᵢ, qui permettent de compléter le tableau ci-dessus pour les années 2018 et 2021. Arrondir les résultats à 0,001 près. »',
  '2. a. « Déterminer le coefficient de corrélation linéaire, arrondi à 0,001 près, de la série statistique (xᵢ ; zᵢ). »',
  '2. b. « Comparer les coefficients de corrélation linéaire des séries (xᵢ ; yᵢ) et (xᵢ ; zᵢ) et préciser pour quelle série un ajustement affine est-il le plus pertinent. »',
  '3. « Déterminer l’équation de la droite de régression de z en x, par la méthode des moindres carrés, sous la forme z = ax + b, où les coefficients a et b seront arrondis à 0,001 près. »',
  '4. « On décide d’approcher ce nuage de points par la droite d’équation : z = 0,29x + 6,23. Calculer le nombre de naissances envisageables en 2023 selon ce modèle d’évolution. »',
];

const DONNEES_DES_ECRANS = {
  'B1-11-A1-02-MISSION': '400 | 0,08 | 1 000',
  'B1-11-A2-04-EXEMPLE': '3 | 30 | 40 | 0 | 8',
  'B1-11-A2-05-EXERCICE': '4 | 52 | 70 | 0 | 10',
  'B1-11-A2-06-CAS-NEUF': '0,2 | 9,6 | 180 | 5 | 30',
  'B1-11-A3-04-EXEMPLE': '500 | 0,06 | 10',
  'B1-11-A2-03-COURS': 'change de signe',
  'B1-11-A4-03-COURS': 'x est le rang',
  'B1-11-A5-02-FICHE-MEMO': 'change de signe',
  'B1-11-A3-05-EXERCICE': '400 | 0,08 | 10',
  'B1-11-A3-06-CAS-NEUF': '12 000 | 0,25 | 3',
  'B1-11-A4-04-EXEMPLE': '300 | 0,05 | 600',
  'B1-11-A4-05-EXERCICE': '250 | 0,03 | 0,2 | 4,6 | 1 000',
};

const JUGEMENTS = {
  'b1-11-a2-vote-droite': 'Elle monte de 5',
  'b1-11-a2-vote-sommet': 'Elle est nulle',
  'b1-11-a2-derivee': `−${-2 * JOUEURS[0]}x + ${JOUEURS[1]}`,
  'b1-11-a2-neuf-sens': 'Il baisse',
  'b1-11-a3-vote-double': `${100 * 2 ** 3} abonnés`,
  'b1-11-a3-vote-baisse': 'Elle baisse sans devenir négative',
  'b1-11-a3-derivee': `${NANTES.a * NANTES.k}e^(0,08x)`,
  'b1-11-a3-neuf-derivee': `−${entiers(-MACHINE.a * MACHINE.k)}e^(−0,25x)`,
  'b1-11-a4-vote-inverse': `Environ ${Math.round(Math.log(7.39))}`,
  'b1-11-a4-vote-inconnue': 'x = ln 50',
  'b1-11-a4-annale-serie': 'La série (xᵢ ; zᵢ)',
  'b1-11-a4-annale-rang': `x = ${2023 - 2017}`,
  'b1-11-r-derivee': `${2 * 6}x + 5`,
  'b1-11-r-sens': 'Elle descend',
  'b1-11-r-sommet': `En x = ${enFrancais(34 / 4, 1)}`,
  'b1-11-r-pente': '−7',
  'b1-11-r-depart': '230',
  'b1-11-r-signe-de-k': 'Elle baisse sans atteindre 0',
  'b1-11-r-taux': `Environ ${euros(tauxEnPourCent({ a: 1, k: 0.05 }))} %`,
  'b1-11-r-derivee-exp': `${30 * 0.2}e^(0,2x)`,
  'b1-11-r-ln': 'ln 12',
  'b1-11-r-isoler': `0,1x = ln ${400 / 50}`,
  'b1-11-r-seuil': `${Math.ceil(7.2)} mois`,
  'b1-11-r-retour': 'e^3,4',
} as const;

describe('B111-1 · le cours se recalcule', () => {
  decrireUnCoursAAnnale(COURS_B1_11, {
    enonce: ENONCE,
    donnees: DONNEES_DES_ECRANS,
    jugements: JUGEMENTS,
    numeriques: {
      'b1-11-a2-heure': [
        sommetDe(JOUEURS),
        2 * sommetDe(JOUEURS),
        valeurEn(JOUEURS, sommetDe(JOUEURS)),
      ],
      'b1-11-a2-joueurs': [
        valeurEn(JOUEURS, sommetDe(JOUEURS)),
        sommetDe(JOUEURS),
        penteEn(JOUEURS, sommetDe(JOUEURS)),
      ],
      'b1-11-a2-neuf-pente': [
        penteEn(CARTE, 10),
        valeurEn(CARTE, 10),
        0.2 * 10 - 9.6,
      ].map(auDixieme),
      'b1-11-a2-neuf-minimum': [
        sommetDe(CARTE),
        2 * sommetDe(CARTE),
        valeurEn(CARTE, sommetDe(CARTE)),
      ].map(auDixieme),
      'b1-11-a3-dix-mois': [
        valeur(NANTES, 10),
        lueCommeProduit(NANTES, 10),
        NANTES.a * (1 + NANTES.k * 10),
      ].map(Math.round),
      'b1-11-a3-taux': [
        tauxEnPourCent(NANTES),
        100 * NANTES.k,
        100 + tauxEnPourCent(NANTES),
      ].map(auCentime),
      'b1-11-a3-neuf-valeur': [
        valeur(MACHINE, 3),
        valeur({ ...MACHINE, k: -MACHINE.k }, 3),
        lueCommeProduit(MACHINE, 3),
      ].map(Math.round),
      'b1-11-a3-neuf-perte': [
        -tauxEnPourCent(MACHINE),
        -100 * MACHINE.k,
        100 + tauxEnPourCent(MACHINE),
      ].map(auCentime),
      'b1-11-a4-angers-x': [
        atteint(ANGERS, 1000),
        1000 / ANGERS.a / ANGERS.k,
        Math.log10(1000 / ANGERS.a) / ANGERS.k,
      ].map(auDixieme),
      'b1-11-a4-angers-mois': [
        Math.ceil(atteint(ANGERS, 1000)),
        Math.floor(atteint(ANGERS, 1000)),
        Math.ceil(1000 / ANGERS.a / ANGERS.k),
      ],
      'b1-11-a4-laval': [
        Math.round(Math.exp(Z_DE_LAVAL)),
        auDixieme(Z_DE_LAVAL),
        Math.round(Math.E * Z_DE_LAVAL),
      ],
      'b1-11-a4-annale-z-2018': [
        Z[1],
        auMillieme(Math.log10(645)),
        auMillieme(645 / Math.E),
      ],
      'b1-11-a4-annale-z-2021': [
        Z[4],
        auMillieme(Math.log10(1695)),
        auMillieme(1695 / Math.E),
      ],
      'b1-11-a4-annale-correlation': [
        auMillieme(correlation(RANGS, Z)),
        auMillieme(DROITE.pente),
        auMillieme(DROITE.ordonnee),
      ],
      'b1-11-a4-annale-a': [
        DROITE.pente,
        DROITE_INVERSEE.pente,
        DROITE.ordonnee,
      ].map(auMillieme),
      'b1-11-a4-annale-b': [
        DROITE.ordonnee,
        DROITE_INVERSEE.ordonnee,
        DROITE.pente,
      ].map(auMillieme),
      'b1-11-a4-annale-naissances': [
        Math.round(Math.exp(zDuModele(6))),
        auCentime(zDuModele(6)),
        Math.round(Math.exp(zDuModele(5))),
      ],
    },
  });

  it('garde les optimums dans l’intervalle de chaque énoncé, avec le bon sens de variation', () => {
    (
      [
        [TOURS, 0, 8, -1],
        [JOUEURS, 0, 10, -1],
        [CARTE, 5, 30, 1],
      ] as const
    ).forEach(([fonction, debut, fin, signe]) => {
      const sommet = sommetDe(fonction);

      expect(sommet).toBeGreaterThan(debut);
      expect(sommet).toBeLessThan(fin);
      expect(Math.sign(penteEn(fonction, sommet + 1))).toBe(signe);
      expect(
        Math.min(valeurEn(fonction, debut), valeurEn(fonction, fin)),
      ).toBeGreaterThan(0);
    });
  });

  it('trouve les mêmes coefficients avec les z arrondis du tableau et avec les z exacts', () => {
    const exacts = NAISSANCES.map((y) => Math.log(y));
    const droite = droiteDesMoindresCarres(RANGS, exacts);

    expect([droite.pente, droite.ordonnee].map(auMillieme)).toEqual(
      [DROITE.pente, DROITE.ordonnee].map(auMillieme),
    );
    expect(auMillieme(correlation(RANGS, exacts))).toBe(
      auMillieme(correlation(RANGS, Z)),
    );
  });

  it('n’écrit aucun exposant à plat dans un titre', () => {
    const titres = COURS_B1_11.ecrans.flatMap((ecran) => {
      const { titre } = ecran;
      return [titre, JSON.stringify(ecran).match(/"title":"[^"]*"/gu) ?? []];
    });

    expect(titres.flat().filter((titre) => titre?.includes('^'))).toEqual([]);
  });

  it('recalcule les mauvaises réponses chiffrées des votes depuis leur erreur', () => {
    attendreLesPiegesDesVotes(COURS_B1_11, {
      'b1-11-a2-vote-droite': ['Elle monte de 20', `Elle monte de ${5 + 20}`],
      'b1-11-a2-derivee': [
        `−4x + ${JOUEURS[1]}`,
        `−8x + ${JOUEURS[1] + JOUEURS[2]}`,
      ],
      'b1-11-a3-vote-double': [
        `${100 * 2 * 3} abonnés`,
        `${100 + 3 * 100} abonnés`,
      ],
      'b1-11-a3-derivee': [
        `${NANTES.a}e^(0,08x)`,
        `${entiers(NANTES.a / NANTES.k)}e^(0,08x)`,
      ],
      'b1-11-a3-neuf-derivee': [
        `${entiers(MACHINE.a)}e^(−0,25x)`,
        `${entiers(-MACHINE.a * MACHINE.k)}e^(−0,25x)`,
      ],
      'b1-11-r-derivee-exp': ['30e^(0,2x)', `${30 / 0.2}e^(0,2x)`],
      'b1-11-a4-vote-inverse': [
        `Environ ${euros(Math.log10(7.39))}`,
        `Environ ${euros(7.39 / Math.E)}`,
      ],
      'b1-11-a4-annale-rang': [`x = ${2022 - 2017}`, 'x = 2023'],
      'b1-11-r-derivee': ['6x + 5', `12x + ${5 + 9}`],
      'b1-11-r-depart': ['0', `${230 * 0.1}`],
      'b1-11-r-taux': [
        '5 %',
        `Environ ${euros(100 + tauxEnPourCent({ a: 1, k: 0.05 }))} %`,
      ],
    });
  });

  it('relance chaque erreur sur ce qui l’a causée', () => {
    const entiersVoisins = 'Testez les deux nombres entiers autour de x';
    const tauxOuCoefficient = 'le taux, ou le nombre par lequel on multiplie';
    const ajouterOuMultiplier = 'ajoute-t-on ou multiplie-t-on';
    const toucheLn = 'ln est une touche de la calculatrice';
    const abscisse = 'où l’on atteint le meilleur résultat';

    attendreLesRelances(COURS_B1_11, [
      ['b1-11-a4-angers-mois', '46', entiersVoisins],
      ['b1-11-r-seuil', '7 mois', entiersVoisins],
      ['b1-11-r-seuil', '7,2 mois', entiersVoisins],
      ['b1-11-a3-taux', '108.33', tauxOuCoefficient],
      ['b1-11-a3-neuf-perte', '77.88', tauxOuCoefficient],
      ['b1-11-r-taux', 'Environ 105,13 %', tauxOuCoefficient],
      ['b1-11-a3-vote-double', '600 abonnés', ajouterOuMultiplier],
      ['b1-11-a3-vote-double', '400 abonnés', ajouterOuMultiplier],
      [
        'b1-11-a3-vote-baisse',
        'Elle devient vite négative',
        ajouterOuMultiplier,
      ],
      [
        'b1-11-r-signe-de-k',
        'Elle finit par être négative',
        ajouterOuMultiplier,
      ],
      ['b1-11-a3-vote-baisse', 'Elle augmente', 'Comparez f(1) et f(2)'],
      ['b1-11-a4-annale-z-2018', '237.282', toucheLn],
      ['b1-11-a4-annale-z-2021', '623.556', toucheLn],
      ['b1-11-a4-vote-inverse', 'Environ 2,72', toucheLn],
      ['b1-11-a4-annale-serie', 'La série (xᵢ ; yᵢ)', 'bien alignés'],
      ['b1-11-r-sommet', 'En x = 34', abscisse],
      ['b1-11-r-sommet', 'En x = 0', abscisse],
    ]);
  });

  it('ne souffle rien par un titre, n’ajoute rien au sujet et ne répète pas l’écran dans ses notes', () => {
    const texteEntier = JSON.stringify(COURS_B1_11.ecrans);

    [
      'à l’envers',
      'nouvelle touche, ln',
      'L’exercice porte sur',
      'multiplicateurs : t = e^k − 1',
      'par les points : on ajuste z',
    ].forEach((texte) => expect(texteEntier).not.toContain(texte));
  });

  it('recalcule les exemples, les corrections et les notes que les égalités ne lisent pas', () => {
    attendreLesCalculs(COURS_B1_11, [
      '720 inscrits',
      `= ${valeurEn(TOURS, sommetDe(TOURS))} visiteurs`,
      `V′(4) = ${penteEn(TOURS, 4)}`,
      `V′(6) = −${-penteEn(TOURS, 6)}`,
      `e^0,5 ≈ ${euros(Math.exp(0.5))}`,
      `e^0,6 ≈ ${enFrancais(Math.exp(0.6), 4)}`,
      `environ ${entiers(valeur(LE_MANS, 10))} abonnés`,
      `e^0,06 ≈ ${enFrancais(Math.exp(0.06), 4)}`,
      `+ ${euros(tauxEnPourCent(LE_MANS))} % par mois`,
      `e^0,8 ≈ ${enFrancais(Math.exp(0.8), 4)}`,
      `e^0,08 ≈ ${enFrancais(Math.exp(0.08), 4)}`,
      `e^(−0,75) ≈ ${enFrancais(Math.exp(-0.75), 5)}`,
      `e^(−0,25) ≈ ${enFrancais(Math.exp(-0.25), 4)}`,
      `ln 2, soit environ ${enFrancais(Math.log(2), 4)}`,
      `13 mois : environ ${entiers(valeur(RENNES, 13))} membres. 14 mois : ${entiers(valeur(RENNES, 14))}. Il faut ${Math.ceil(atteint(RENNES, 600))} mois.`,
      `ln 4 ≈ ${enFrancais(Math.log(4), 4)}`,
      `y = e^6,6 ≈ ${enFrancais(Math.exp(6.6), 1)}`,
      `≈ ${enFrancais(atteint(NANTES, 1000), 1)}, donc 1 000 inscrits au bout de ${Math.ceil(atteint(NANTES, 1000))} mois`,
      `ln 645 ≈ ${enFrancais(Math.log(645), 3)}`,
      `ln 1 695 ≈ ${enFrancais(Math.log(1695), 3)}`,
      `a ≈ ${enFrancais(DROITE.pente, 4)}`,
      `b ≈ ${enFrancais(DROITE.ordonnee, 3)}`,
      `e^7,97 ≈ ${entiers(Math.exp(7.97) - 0.5)},9`,
      `e¹ ≈ ${enFrancais(Math.E, 3)}`,
    ]);
    expect(NANTES.a * (1 + 10 * NANTES.k)).toBe(720);
  });

  it('dessine les valeurs que ses légendes annoncent', () => {
    const colline: Trinome = [-1, 8, 0];
    const { steps } = proprietesV2(COURS_B1_11, 'B1-11-A2-02-COURBE-PENTE') as {
      readonly steps: readonly {
        readonly tangent: Readonly<Record<'x' | 'y' | 'slope', number>>;
      }[];
    };

    attendreLaColline(COURS_B1_11, 'B1-11-A2-02-COURBE-PENTE', 8);
    expect(steps).toHaveLength(3);
    steps.forEach(({ tangent: { x, y, slope } }) => {
      expect(y).toBe(valeurEn(colline, x));
      expect(slope).toBe(penteEn(colline, x));
    });
    expect(
      seriesTracees(COURS_B1_11, 'B1-11-A3-02-GRAPHE-EXPONENTIELLE'),
    ).toEqual([
      [0, 1, 2, 3, 4, 5].map((x) => auCentime(valeur({ a: 10, k: 0.5 }, x))),
    ]);
    expect(seriesTracees(COURS_B1_11, 'B1-11-A4-02-GRAPHE-LOGARITHME')).toEqual(
      [[10, 20, 40, 80, 160].map((y) => auCentime(Math.log(y)))],
    );
  });
});
