import { buildCoursDuContenu } from '../../../../../../../test/factories/formations/cours/contenus-de-cours.factory';
import * as feuille from '../../../../../../../test/helpers/formations/cours/feuille-de-cours';
import * as fiche from '../../../../../../../test/helpers/formations/cours/fiche-de-cours';
import * as relecture from '../../../../../../../test/helpers/formations/cours/relecture-des-reponses';
import { COURS_B1_06 } from './b1-06.cours';

const COURS = buildCoursDuContenu(COURS_B1_06);

type Suite = (rang: number) => number;

const arithmetique =
  (depart: number, raison: number, premierRang: number): Suite =>
  (rang) =>
    depart + (rang - premierRang) * raison;

const geometrique =
  (depart: number, raison: number, premierRang: number): Suite =>
  (rang) =>
    depart * raison ** (rang - premierRang);

const somme = (suite: Suite, premier: number, dernier: number): number => {
  let total = 0;
  for (let rang = premier; rang <= dernier; rang += 1) {
    total += suite(rang);
  }
  return total;
};

const club = arithmetique(240, 35, 0);
const avance = arithmetique(6300, -450, 1);
const logiciel = geometrique(1200, 1.05, 0);
const borne = geometrique(8000, 0.85, 0);
const tournois = arithmetique(15, 3, 1);
const lots = geometrique(400, 1.1, 1);
const propositionA = arithmetique(200, 10, 1);
const propositionB = geometrique(180, 1.06, 1);

const ecartDesTotaux = (annees: number): number =>
  somme(propositionA, 1, annees) - somme(propositionB, 1, annees);

const enFrancais = (valeur: number, decimales: number): string =>
  valeur
    .toFixed(decimales)
    .replace('.', ',')
    .replace(/^(\d)(\d{3})(?!\d)/u, '$1 $2');

const avantageDeB = (ecart: number): string =>
  `La proposition B, de ${enFrancais(ecart, 2)} €`;

const hausseCumulee = (taux: number, fois: number): string =>
  `${enFrancais(((1 + taux) ** fois - 1) * 100, 0)} %`;

const ECRANS_INVENTES = [
  'B1-06-A1-02-MISSION',
  'B1-06-A2-04-EXEMPLE',
  'B1-06-A2-05-EXERCICE',
  'B1-06-A2-06-CAS-NEUF',
  'B1-06-A3-04-EXEMPLE',
  'B1-06-A3-05-EXERCICE',
  'B1-06-A3-06-CAS-NEUF',
  'B1-06-A4-04-EXEMPLE',
  'B1-06-A4-05-EXERCICE',
];

const DONNEES_DES_ECRANS = [
  [
    'B1-06-A1-02-MISSION',
    [
      '240 adhérents en 2025, et 35 adhérents de plus chaque année',
      '1 200 € en 2025, et 5 % de plus chaque année',
      'l’effectif du club en 2045',
      'Données fictives Partie Libre',
    ],
  ],
  [
    'B1-06-A2-01-QUESTION',
    ['part avec 12 points et gagne 5 points à chaque visite'],
  ],
  [
    'B1-06-A2-04-EXEMPLE',
    [
      'répare 18 consoles en janvier (u₁), puis 4 de plus chaque mois. Combien en répare-t-elle en décembre ?',
      'u₁₂ = 18 + 11 × 4 = 62',
    ],
  ],
  [
    'B1-06-A2-05-EXERCICE',
    [
      '240 adhérents en 2025, puis 35 de plus chaque année. On note uₙ l’effectif de l’année 2025 + n',
      'Combien vaut u₃ ?',
      'Combien d’adhérents le club compte-t-il en 2033 ?',
    ],
  ],
  [
    'B1-06-A2-06-CAS-NEUF',
    [
      'Il reste 6 300 € à payer en janvier (v₁), puis 450 € de moins chaque mois.',
      'Combien reste-t-il à payer en septembre ?',
    ],
  ],
  [
    'B1-06-A3-04-EXEMPLE',
    [
      'reçoit 2 500 visites en janvier (v₁), puis 8 % de plus chaque mois. Combien en reçoit-il en juin ?',
      'v₆ = 2 500 × 1,08⁵ ≈ 3 673',
    ],
  ],
  [
    'B1-06-A3-05-EXERCICE',
    [
      'coûte 1 200 € en 2025, puis 5 % de plus chaque année. On note pₙ son prix de l’année 2025 + n',
      'Combien vaut p₂ ?',
      'Combien le logiciel coûte-t-il en 2035 ? Arrondir au centime.',
    ],
  ],
  [
    'B1-06-A3-06-CAS-NEUF',
    [
      'achetée 8 000 €. Elle perd 15 % de sa valeur chaque année.',
      'Combien vaut la borne après 3 ans ?',
    ],
  ],
  [
    'B1-06-A4-04-EXEMPLE',
    [
      'reçoivent 60 € le premier mois. La première reçoit ensuite 15 € de plus chaque mois, la seconde 20 % de plus. Laquelle contient le plus après 6 mois ?',
      '60 × (1 − 1,2⁶) ÷ (1 − 1,2), soit 60 × 9,92992 ≈ 595,80',
      '6 × (60 + 135) ÷ 2, soit 6 × 97,5 = 585',
    ],
  ],
  [
    'B1-06-A4-05-EXERCICE',
    [
      '15 tournois la première année (t₁), puis 3 de plus chaque année. Le budget des lots est de 400 € la première année (b₁), puis augmente de 10 % par an.',
      'Combien de tournois la huitième année ?',
      'Combien de tournois en tout pendant ces huit ans ?',
    ],
  ],
] as const;

const ENONCE_OFFICIEL = [
  'Un formulaire est présent à la fin de cette partie.',
  'Somme des termes d’une suite arithmétique : u₁ + u₂ + … + uₙ = n × (u₁ + uₙ)/2.',
  'Somme des termes d’une suite géométrique où q est la raison de la suite et q ≠ 1 : u₁ + u₂ + … + uₙ = u₁ × (1 − qⁿ)/(1 − q).',
  '1. « Étude de la proposition A. » a.',
  '2. « Étude de la proposition B. » a.',
  'BTS Comptabilité et gestion, Métropole, 13 mai 2019, exercice 2, partie B',
  'Afin d’assurer son appartement, le couple compare deux propositions :',
  'Proposition A : le montant de l’assurance est de 200 euros la première année puis augmente de 10 euros par an,',
  'Proposition B : le montant de l’assurance est de 180 euros la première année puis augmente de 6 % par an.',
  'On note aₙ le montant de l’assurance avec la proposition A et bₙ celui avec la proposition B la n-ième année. Ainsi a₁ = 200 et b₁ = 180.',
  '« Calculer a₂ puis a₃. »',
  '« Donner la nature de la suite (aₙ) en précisant sa raison. »',
  '« Donner, pour tout entier naturel n non nul, aₙ en fonction de n. »',
  '« Calculer b₂ puis b₃. »',
  '« Donner la nature de la suite (bₙ) en précisant sa raison. »',
  '« Donner, pour tout entier naturel n non nul, bₙ en fonction de n. »',
  '« Quelle proposition est la plus avantageuse si le couple conserve son assurance pendant 10 ans ? Justifier la réponse. Toute trace de recherche, même non aboutie, sera prise en compte. »',
];

const JUGEMENTS = {
  'b1-06-a2-vote-trois': [
    'part avec 12 points et gagne 5 points à chaque visite. Combien de points après 3 visites ?',
    String(12 + 3 * 5),
  ],
  'b1-06-a2-vote-quarante': ['après 40 visites', '12 + 40 × 5'],
  'b1-06-a2-nature': [
    'Quelle est la nature de la suite (uₙ) ?',
    'Arithmétique de raison 35',
  ],
  'b1-06-a2-formule': ['Quelle formule donne uₙ ?', 'uₙ = 240 + 35 × n'],
  'b1-06-a2-neuf-formule': [
    'Quelle formule donne vₙ ?',
    'vₙ = 6 300 − 450 × (n − 1)',
  ],
  'b1-06-a2-neuf-reconnaitre': [
    'de 12 à 19, puis à 26, puis à 33',
    'Arithmétique de raison 7',
  ],
  'b1-06-a3-vote-coefficient': [
    'augmente de 4 % par an',
    enFrancais(1 + 0.04, 2),
  ],
  'b1-06-a3-vote-theo': [
    '« 5 % par an pendant dix ans, cela fait 50 % de plus. »',
    `Environ ${hausseCumulee(0.05, 10)}`,
  ],
  'b1-06-a3-nature': [
    'Quelle est la nature de la suite (pₙ) ?',
    'Géométrique de raison 1,05',
  ],
  'b1-06-a3-formule': ['Quelle formule donne pₙ ?', 'pₙ = 1 200 × 1,05ⁿ'],
  'b1-06-a3-neuf-raison': [
    'la raison de la suite (wₙ)',
    enFrancais(1 - 0.15, 2),
  ],
  'b1-06-a3-neuf-reconnaitre': ['de 40 € à 44 €, puis à 48 €', 'Arithmétique'],
  'b1-06-a4-vote-total': [
    '100 € en mars, 120 € en avril et 140 € en mai. Combien a-t-il rapporté en tout ?',
    `${100 + 120 + 140} €`,
  ],
  'b1-06-a4-vote-compter': ['Du rang 0 au rang 6', String(6 - 0 + 1)],
  'b1-06-a4-formule-lots': [
    'le budget total des lots pendant ces huit ans',
    '400 × (1 − 1,1⁸) ÷ (1 − 1,1)',
  ],
  'b1-06-a4-annale-nature-a': ['(aₙ)', 'Arithmétique de raison 10'],
  'b1-06-a4-annale-formule-a': [
    'aₙ en fonction de n',
    'aₙ = 200 + 10 × (n − 1)',
  ],
  'b1-06-a4-annale-nature-b': ['(bₙ)', 'Géométrique de raison 1,06'],
  'b1-06-a4-annale-formule-b': ['bₙ en fonction de n', 'bₙ = 180 × 1,06ⁿ⁻¹'],
  'b1-06-a4-annale-choix': [
    'la plus avantageuse si le couple conserve son assurance pendant 10 ans ? Justifier la réponse. Toute trace de recherche, même non aboutie, sera prise en compte. » Et de combien ?',
    avantageDeB(ecartDesTotaux(10)),
  ],
  'b1-06-r-ajouter': [
    'On ajoute 9 à chaque étape.',
    'Arithmétique de raison 9',
  ],
  'b1-06-r-taux': ['+ 3 % à chaque étape.', 'Géométrique de raison 1,03'],
  'b1-06-r-reconnaitre': ['2, puis 6, puis 18.', 'Géométrique de raison 3'],
  'b1-06-r-depart-zero': [
    'u₀ = 10 et r = 3. Que vaut u₄ ?',
    String(arithmetique(10, 3, 0)(4)),
  ],
  'b1-06-r-depart-un': [
    'u₁ = 10 et r = 3. Que vaut u₄ ?',
    String(arithmetique(10, 3, 1)(4)),
  ],
  'b1-06-r-puissance': [
    'u₀ = 5 et q = 2. Que vaut u₃ ?',
    String(geometrique(5, 2, 0)(3)),
  ],
  'b1-06-r-baisse': ['baisse de 20 % par an', enFrancais(1 - 0.2, 1)],
  'b1-06-r-decroit': ['pour raison −4', 'Elle décroît'],
  'b1-06-r-deux-hausses': [
    '+ 10 % deux années de suite',
    hausseCumulee(0.1, 2),
  ],
  'b1-06-r-compter': ['Du rang 3 au rang 9', String(9 - 3 + 1)],
  'b1-06-r-somme': [
    'Cinq termes d’une suite arithmétique, de 10 à 30.',
    String(somme(arithmetique(10, 5, 1), 1, 5)),
  ],
  'b1-06-r-cumul': [
    '« Combien a-t-on payé en cinq ans ? »',
    'La somme des cinq termes',
  ],
} as const;

const piegesDe = (id: string) =>
  fiche
    .votesDuContenu(COURS_B1_06)
    .find((vote) => vote.id === id)
    ?.options.filter(({ confusion }) => confusion !== null)
    .map(({ libelle, confusion }) => [libelle, confusion]);

const seriesDe = (screenId: string): readonly (readonly number[])[] => {
  const { series, source } = feuille.proprietesV2(COURS_B1_06, screenId);

  expect(source).toContain('données fictives');
  return (series as readonly { readonly values: readonly number[] }[]).map(
    ({ values }) => values,
  );
};

const rangs = (nombre: number): number[] =>
  Array.from({ length: nombre }, (_, rang) => rang);

describe('B106-1 · le cours se recalcule', () => {
  fiche.decrireUnCoursPubliable(COURS, { ecrans: 26, minutes: 121 });

  it('finit par l’annale, le rappel et la fiche mémo', () => {
    expect(
      COURS_B1_06.ecrans.slice(-3).map(({ screenId }) => screenId),
    ).toEqual([
      'B1-06-A4-06-CAS-NEUF',
      'B1-06-A5-01-RAPPEL',
      'B1-06-A5-02-FICHE-MEMO',
    ]);
  });

  it('cite l’énoncé officiel de 2019 mot pour mot', () => {
    const annale = feuille.texteDeLEcran(COURS_B1_06, 'B1-06-A4-06-CAS-NEUF');

    ENONCE_OFFICIEL.forEach((phrase) => expect(annale).toContain(phrase));
  });

  it.each(DONNEES_DES_ECRANS)(
    'écrit à %s les données que le calcul reprend',
    (screenId, phrases) => {
      const texte = feuille.texteDeLEcran(COURS_B1_06, screenId);

      phrases.forEach((phrase) => expect(texte).toContain(phrase));
    },
  );

  it('propose deux mauvaises réponses au moins à chaque vote, et juge chaque bonne réponse', () => {
    fiche.attendreDeuxPiegesParVote(fiche.votesDuContenu(COURS_B1_06));
    relecture.attendreLesJugements(COURS_B1_06, JUGEMENTS);
  });

  it('recalcule les deux pièges du choix entre les assurances', () => {
    const ecartDeLaDixiemeAnnee = propositionB(10) - propositionA(10);

    expect(piegesDe('b1-06-a4-annale-choix')).toEqual([
      [
        `La proposition A, de ${enFrancais(ecartDeLaDixiemeAnnee, 2)} €`,
        'terme-pris-pour-somme',
      ],
      [avantageDeB(ecartDesTotaux(9)), 'nombre-de-termes-decale'],
    ]);
  });

  it('recalcule les pièges des hausses successives', () => {
    expect(piegesDe('b1-06-a3-vote-theo')).toEqual([
      [`${enFrancais(10 * 5, 0)} %`, 'taux-successifs-additionnes'],
      [`Environ ${hausseCumulee(0.05, 9)}`, 'rang-decale'],
    ]);
    expect(piegesDe('b1-06-r-deux-hausses')).toEqual([
      [`${enFrancais(2 * 10, 0)} %`, 'taux-successifs-additionnes'],
      [hausseCumulee(0.1, 1), 'rang-decale'],
    ]);
  });

  it('dit fictives les données de chaque écran inventé, jamais celles de l’annale', () => {
    const fictif = (screenId: string): boolean =>
      feuille.texteDeLEcran(COURS_B1_06, screenId).includes('Données fictives');

    expect(ECRANS_INVENTES.filter((screenId) => !fictif(screenId))).toEqual([]);
    expect(fictif('B1-06-A4-06-CAS-NEUF')).toBe(false);
  });

  it('nomme les deux totaux de l’annale comme une étape ajoutée', () => {
    const annale = feuille.texteDeLEcran(COURS_B1_06, 'B1-06-A4-06-CAS-NEUF');

    ['A', 'B'].forEach((proposition) =>
      expect(annale).toContain(
        `Étape ajoutée par le cours : combien coûte en tout la proposition ${proposition} pendant 10 ans ?`,
      ),
    );
  });

  it('écrit la fiche mémo avec les mots et le taux de la page de cours', () => {
    const memo = feuille.texteDeLEcran(COURS_B1_06, 'B1-06-A5-02-FICHE-MEMO');

    expect(memo).toContain('On ajoute toujours le même nombre : arithmétique');
    expect(memo).toContain(
      'On multiplie toujours par le même nombre : géométrique',
    );
    expect(memo).toContain('d’un taux t ?');
    expect(memo).toContain('Pour 5 %, t = 0,05.');
    expect(memo).not.toContain('t %');
  });

  it('recalcule les résultats intermédiaires des exemples guidés', () => {
    const premiere = arithmetique(60, 15, 1);
    const seconde = geometrique(60, 1.2, 1);
    const cagnottes = feuille.texteDeLEcran(COURS_B1_06, 'B1-06-A4-04-EXEMPLE');
    const visites = feuille.texteDeLEcran(COURS_B1_06, 'B1-06-A3-04-EXEMPLE');
    const totalDeLaPremiere = somme(premiere, 1, 6);
    const totalDeLaSeconde = somme(seconde, 1, 6);

    [
      `= ${enFrancais(premiere(6), 0)} €`,
      `soit 6 × ${enFrancais(totalDeLaPremiere / 6, 1)} = ${enFrancais(totalDeLaPremiere, 0)} €`,
      `soit 60 × ${enFrancais(totalDeLaSeconde / 60, 5)} ≈ ${enFrancais(totalDeLaSeconde, 2)} €`,
      `= ${enFrancais(totalDeLaSeconde - totalDeLaPremiere, 2)} : la seconde`,
    ].forEach((ecrit) => expect(cagnottes).toContain(ecrit));
    expect(visites).toContain(
      `≈ ${enFrancais(geometrique(2500, 1.08, 1)(6), 0)} visites`,
    );
    expect(visites).toContain(
      `donnerait ${enFrancais(arithmetique(2500, 2500 * 0.08, 1)(6), 0)}`,
    );
  });

  it('recalcule les réponses à la mission données au formateur', () => {
    const notes = COURS_B1_06.ecrans.map((ecran) => ecran.notes).join(' ');

    expect(notes).toContain(`= ${enFrancais(club(20), 0)} adhérents`);
    expect(notes).toContain(
      `≈ ${enFrancais(somme(logiciel, 0, 9), 2).replace(/^(\d{2})(\d{3})/u, '$1 $2')} €`,
    );
  });

  it('recalcule chaque égalité écrite dans le cours', () => {
    relecture.attendreDesEgalitesJustes(COURS_B1_06, 35);
  });

  it('recalcule chaque réponse numérique et ses pièges, terme par terme', () => {
    fiche.attendreLesNumeriques(COURS, {
      'b1-06-a2-rang-trois': [club(3), club(2), club(4)],
      'b1-06-a2-annee': [club(8), club(7), club(9)],
      'b1-06-a2-neuf-septembre': [avance(9), avance(10), avance(8)],
      'b1-06-a3-rang-deux': [
        logiciel(2),
        arithmetique(1200, 1200 * 0.05, 0)(2),
        logiciel(1),
      ],
      'b1-06-a3-dix-ans': [
        logiciel(10),
        arithmetique(1200, 1200 * 0.05, 0)(10),
        logiciel(9),
      ],
      'b1-06-a3-neuf-trois-ans': [
        borne(3),
        arithmetique(8000, -8000 * 0.15, 0)(3),
        borne(2),
      ],
      'b1-06-a4-huitieme': [tournois(8), tournois(9), tournois(7)],
      'b1-06-a4-total-tournois': [
        somme(tournois, 1, 8),
        tournois(8),
        somme(tournois, 1, 7),
      ],
      'b1-06-a4-total-lots': [somme(lots, 1, 8), lots(8), somme(lots, 1, 7)],
      'b1-06-a4-annale-a3': [propositionA(3), propositionA(2), propositionA(4)],
      'b1-06-a4-annale-b3': [
        propositionB(3),
        propositionB(2),
        arithmetique(180, 180 * 0.06, 1)(3),
      ],
      'b1-06-a4-annale-total-a': [
        somme(propositionA, 1, 10),
        propositionA(10),
        somme(propositionA, 1, 9),
      ],
      'b1-06-a4-annale-total-b': [
        somme(propositionB, 1, 10),
        propositionB(10),
        somme(propositionB, 1, 9),
      ],
    });
  });

  it('dessine des suites qui obéissent à la règle qu’elles montrent', () => {
    const [jetons] = seriesDe('B1-06-A2-02-GRAPHE-JETONS');
    const [abonnes] = seriesDe('B1-06-A3-02-GRAPHE-ABONNES');
    const [versements, totaux] = seriesDe('B1-06-A4-02-GRAPHE-CUMUL');

    expect(jetons).toEqual(rangs(6).map(arithmetique(50, 15, 0)));
    expect(abonnes).toEqual(rangs(5).map(geometrique(160, 1.5, 0)));
    expect(versements).toEqual(rangs(4).map(arithmetique(30, 25, 0)));
    expect(totaux).toEqual(
      rangs(4).map((rang) => somme(arithmetique(30, 25, 0), 0, rang)),
    );
  });
});
