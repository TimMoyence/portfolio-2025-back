import { buildCoursDuContenu } from '../../../../../../../test/factories/formations/cours/contenus-de-cours.factory';
import * as algorithme from '../../../../../../../test/helpers/formations/cours/corrige/algorithme-de-cours';
import {
  attendreLesCalculs,
  decrireUnCoursAAnnale,
  seriesTracees,
} from '../../../../../../../test/helpers/formations/cours/corrige/cours-a-annale';
import * as suites from '../../../../../../../test/helpers/formations/cours/corrige/suites-de-cours';
import * as fiche from '../../../../../../../test/helpers/formations/cours/fiche-de-cours';
import { corrigerFeuille } from '../../../../domain/cours/correction/CorrectionProduction';
import { COURS_B1_07 } from './b1-07.cours';

const COURS = buildCoursDuContenu(COURS_B1_07);
const { arithmetique, geometrique, enFrancais } = suites;

const club = arithmetique(240, 35, 0);
const logiciel = geometrique(1200, 1.05, 0);
const machine = geometrique(6000, 0.82, 0);
const chaine = geometrique(900, 1.12, 0);
const loyer = geometrique(9000, 1.04, 1);
const facture = arithmetique(300, 25, 1);
const versement = arithmetique(80, 10, 1);
const stock = arithmetique(920, -65, 0);
const sanctions = geometrique(87, 1.69, 0);
const cumulDe =
  (suite: suites.Suite): suites.Suite =>
  (rang) =>
    suites.sommeDesTermes(suite, 1, rang);

const depasse =
  (limite: number) =>
  (valeur: number): boolean =>
    valeur > limite;
const atteint =
  (limite: number) =>
  (valeur: number): boolean =>
    valeur >= limite;
const sous =
  (limite: number) =>
  (valeur: number): boolean =>
    valeur < limite;

const RANG_DU_CLUB = suites.premierRangOu(club, depasse(600), 0);
const RANG_DU_LOGICIEL = suites.premierRangOu(logiciel, depasse(2500), 0);
const RANG_DE_LA_REVENTE = suites.premierRangOu(machine, sous(2500), 0);
const MOIS_DU_BUDGET = suites.premierRangOu(cumulDe(facture), depasse(2000), 1);
const RANG_DE_LA_RUPTURE = suites.premierRangOu(stock, sous(400), 0);
const RANG_DES_SANCTIONS = suites.premierRangOu(sanctions, depasse(5000), 0);

const DONNEES_DES_ECRANS = {
  'B1-07-A1-02-MISSION': '240 | 2025 | 35 | 600 | 9 000 € | 4 % | 50 000 €',
  'B1-07-A2-04-EXEMPLE': '900 | 2025 | 12 % | 1 500',
  'B1-07-A2-05-EXERCICE': '240 | 2025 | 35 | 1 200 € | 5 % | 600 | 2 500 €',
  'B1-07-A2-06-CAS-NEUF': '6 000 € | 2023 | 18 % | 2 500 €',
  'B1-07-A3-04-EXEMPLE': '80 € | 10 € de plus que le mois d’avant | 450 €',
  'B1-07-A2-03-COURS': 'monte toujours | descend toujours',
  'B1-07-A5-02-FICHE-MEMO': 'monte toujours | descend toujours',
  'B1-07-A3-05-EXERCICE': '9 000 € | 4 %',
  'B1-07-A3-06-CAS-NEUF': '300 € | 25 € | 2 000 € | 4',
  'B1-07-A4-04-EXEMPLE': '500 | 2026 | 15 %',
  'B1-07-A4-05-EXERCICE': '920 | 24 | 65 | 400',
};

const ENONCE_OFFICIEL = [
  'BTS Comptabilité et gestion, Polynésie, mai 2026, exercice 1 : introduction, puis partie C',
  'La Commission Nationale de l’Informatique et des Libertés (CNIL) est un organisme chargé de veiller à la protection des données personnelles contenues dans les fichiers numériques ou papiers. Pour cela, elle effectue des contrôles et a un pouvoir de mise en demeure et de sanction. Le but de cet exercice est de s’intéresser à certaines des activités de la CNIL sur les dernières années.',
  'On suppose dans cette question qu’à partir de l’année 2024, le nombre de sanctions va augmenter tous les ans de 69 %.',
  'On décide de modéliser ce nombre par une suite (uₙ) où uₙ désigne le nombre de sanctions prises pour l’année (2024 + n). On a ainsi : u₀ = 87.',
  '1. N ← 0\n2. U ← 87\n3. Tant que U ≤ 5 000\n4. N ← …\n5. U ← …\n6. Fin Tant que\n7. N ← N + 2024',
  '1. « Calculer la valeur arrondie à l’unité de u₁, puis de u₂. »',
  '2. « Quelle est la nature de la suite (uₙ) ? Donner sa raison. »',
  '3. « Pour tout entier naturel n, exprimer uₙ en fonction de n. »',
  '4. a. « Recopier et compléter sur votre copie les lignes 4 et 5 de l’algorithme ci-après afin qu’après son exécution, la variable N contienne l’année à partir de laquelle, selon ce modèle, le nombre de sanctions prononcées par la CNIL dépassera 5 000 pour la première fois. »',
  '4. b. « Déterminer la valeur contenue dans la variable N à la fin de l’exécution de l’algorithme précédent. »',
];

const JUGEMENTS = {
  'b1-07-a2-vote-cagnotte': `${suites.premierRangOu(arithmetique(40, 15, 0), atteint(110), 0)} semaines`,
  'b1-07-a2-vote-double': `Le rang ${suites.premierRangOu(geometrique(3, 2, 0), depasse(40), 0)}`,
  'b1-07-a2-preuve': 'v₈ = 290 et v₉ = 320',
  'b1-07-a2-neuf-inegalite': 'wₙ < 2 500',
  'b1-07-a2-neuf-formule': `wₙ = 6 000 × ${enFrancais(1 - 0.18, 2)}ⁿ`,
  'b1-07-a3-vote-abonnement': `${cumulDe(arithmetique(10, 2, 1))(3)} €`,
  'b1-07-a3-vote-dons': [
    'La première',
    'La deuxième',
    'La troisième',
    'La quatrième',
  ][
    suites.premierRangOu(cumulDe(arithmetique(50, 10, 1)), atteint(150), 1) - 1
  ],
  'b1-07-a3-neuf-formule': '=E6+D7',
  'b1-07-a4-vote-seau': 'Verse un verre tant que le seau n’est pas plein',
  'b1-07-a4-vote-sortie': String(
    algorithme.executerAlgorithme(
      'U ← 50. Tant que U < 100 : U ← U + 20. Fin Tant que',
    ).U,
  ),
  'b1-07-a4-condition': 'S ≥ 400',
  'b1-07-a4-ligne': 'S ← S − 65',
  'b1-07-a4-annale-nature': `Géométrique de raison ${enFrancais(1 + 0.69, 2)}`,
  'b1-07-a4-annale-formule': 'uₙ = 87 × 1,69ⁿ',
  'b1-07-a4-annale-ligne-4': 'N ← N + 1',
  'b1-07-a4-annale-ligne-5': 'U ← U × 1,69',
  'b1-07-r-premier-rang': String(
    suites.premierRangOu(arithmetique(480, 510 - 480, 20), depasse(500), 20),
  ),
  'b1-07-r-arrondir': String(
    suites.premierRangOu((rang) => rang, depasse(26.3), 0),
  ),
  'b1-07-r-annee': String(2010 + 9),
  'b1-07-r-atteindre': 'uₙ ≥ 200',
  'b1-07-r-cumul': `${35 + 45 + 55} €`,
  'b1-07-r-cumul-suivant': `${700 + 95} €`,
  'b1-07-r-comparer': 'Le cumul',
  'b1-07-r-condition': 'U ≤ 650',
  'b1-07-r-sortie': String(
    algorithme.executerAlgorithme(
      'U ← 17. Tant que U < 68 : U ← U × 2. Fin Tant que',
    ).U,
  ),
  'b1-07-r-passages': String(
    algorithme.executerAlgorithme(
      'N ← 0 ; U ← 14. Tant que U < 200 : N ← N + 1 ; U ← U + 14. Fin Tant que',
    ).N,
  ),
  'b1-07-r-ligne': `U ← U × ${enFrancais(1 + 0.23, 2)}`,
  'b1-07-r-jamais': 'Aucun',
} as const;

const ALGORITHMES: readonly (readonly [string, Record<string, number>])[] = [
  [
    'N ← 0\nU ← 40\nTant que U ≤ 90\nN ← N + 1\nU ← U + 15\nFin Tant que',
    { N: 4, U: 100 },
  ],
  [
    'N ← 0 ; U ← 500. Tant que U ≤ 800 : N ← N + 1 ; U ← U × 1,15. Fin Tant que. N ← N + 2026',
    { N: 2030, U: geometrique(500, 1.15, 0)(4) },
  ],
  [
    'N ← 0\nS ← 920\nTant que …\nN ← N + 1\nS ← …\nFin Tant que\nN ← N + 24',
    { N: 24 + RANG_DE_LA_RUPTURE, S: stock(RANG_DE_LA_RUPTURE) },
  ],
  [
    '1. N ← 0\n2. U ← 87\n3. Tant que U ≤ 5 000\n4. N ← …\n5. U ← …\n6. Fin Tant que\n7. N ← N + 2024',
    { N: 2024 + RANG_DES_SANCTIONS, U: sanctions(RANG_DES_SANCTIONS) },
  ],
  ['U ← 17. Tant que U < 68 : U ← U × 2. Fin Tant que', { U: 68 }],
  [
    'N ← 0 ; U ← 14. Tant que U < 200 : N ← N + 1 ; U ← U + 14. Fin Tant que',
    { N: 14, U: 210 },
  ],
];

const bonneLigne = (id: string): string => {
  const juste = fiche
    .votesDuContenu(COURS_B1_07)
    .find((vote) => vote.id === id)
    ?.options.find(({ confusion }) => confusion === null);
  return juste?.libelle ?? '';
};

const completer = (algorithmeAffiche: string): string =>
  algorithmeAffiche
    .replace('Tant que …', () => `Tant que ${bonneLigne('b1-07-a4-condition')}`)
    .replace('S ← …', () => bonneLigne('b1-07-a4-ligne'))
    .replace('N ← …', () => bonneLigne('b1-07-a4-annale-ligne-4'))
    .replace('U ← …', () => bonneLigne('b1-07-a4-annale-ligne-5'));

const seriesDe = (screenId: string) => seriesTracees(COURS_B1_07, screenId);

const termes = (suite: suites.Suite, premier: number, dernier: number) =>
  Array.from({ length: dernier - premier + 1 }, (_, ecart) =>
    suite(premier + ecart),
  );

describe('B107-1 · le cours se recalcule', () => {
  decrireUnCoursAAnnale(COURS_B1_07, {
    enonce: ENONCE_OFFICIEL,
    donnees: DONNEES_DES_ECRANS,
    jugements: JUGEMENTS,
    numeriques: {
      'b1-07-a2-rang-club': [RANG_DU_CLUB, RANG_DU_CLUB - 1, RANG_DU_CLUB + 1],
      'b1-07-a2-annee-club': [
        2025 + RANG_DU_CLUB,
        2025 + RANG_DU_CLUB - 1,
        RANG_DU_CLUB,
      ],
      'b1-07-a2-rang-logiciel': [
        RANG_DU_LOGICIEL,
        RANG_DU_LOGICIEL - 1,
        suites.premierRangOu(
          arithmetique(1200, 1200 * 0.05, 0),
          depasse(2500),
          0,
        ),
      ],
      'b1-07-a2-neuf-annee': [
        2023 + RANG_DE_LA_REVENTE,
        2023 + RANG_DE_LA_REVENTE - 1,
        RANG_DE_LA_REVENTE,
      ],
      'b1-07-a3-neuf-quatre-mois': [
        cumulDe(facture)(4),
        facture(4),
        cumulDe(facture)(3),
      ],
      'b1-07-a3-neuf-depasse': [
        cumulDe(facture)(MOIS_DU_BUDGET),
        cumulDe(facture)(MOIS_DU_BUDGET - 1),
        facture(MOIS_DU_BUDGET),
      ],
      'b1-07-a4-passages': [
        24 + RANG_DE_LA_RUPTURE,
        24 + RANG_DE_LA_RUPTURE - 1,
        RANG_DE_LA_RUPTURE,
      ],
      'b1-07-a4-stock': [
        stock(RANG_DE_LA_RUPTURE),
        stock(RANG_DE_LA_RUPTURE - 1),
        stock(RANG_DE_LA_RUPTURE + 1),
      ],
      'b1-07-a4-annale-u2': [
        Math.round(sanctions(2)),
        Math.round(sanctions(1)),
        Math.round(87 * (1 + 2 * 0.69)),
      ],
      'b1-07-a4-annale-sortie': [
        2024 + RANG_DES_SANCTIONS,
        2024 + RANG_DES_SANCTIONS - 1,
        RANG_DES_SANCTIONS,
      ],
    },
  });

  it('exécute chaque algorithme affiché, aucun autre ne reste à l’écran', () => {
    const affiches = algorithme.textesAvecAlgorithme(COURS_B1_07);

    expect(affiches).toHaveLength(ALGORITHMES.length);
    for (const [ecrit, sortie] of ALGORITHMES) {
      expect(affiches.filter((texte) => texte.includes(ecrit))).toHaveLength(1);
      const variables = algorithme.executerAlgorithme(completer(ecrit));

      expect(new Set(Object.keys(variables))).toEqual(
        new Set(Object.keys(sortie)),
      );
      Object.entries(sortie).forEach(([variable, valeur]) =>
        expect(variables[variable]).toBeCloseTo(valeur, 6),
      );
    }
  });

  it('change le résultat de l’exercice 3 à chaque mauvaise condition', () => {
    const [affiche] = ALGORITHMES[2];
    const sortieAvec = (condition: string): Record<string, number> =>
      algorithme.executerAlgorithme(
        completer(affiche.replace('Tant que …', () => `Tant que ${condition}`)),
      );
    const conditions = fiche
      .votesDuContenu(COURS_B1_07)
      .find(({ id }) => id === 'b1-07-a4-condition')?.options;

    expect(
      conditions?.filter(
        ({ libelle }) =>
          sortieAvec(libelle).N === 24 + RANG_DE_LA_RUPTURE &&
          sortieAvec(libelle).S === stock(RANG_DE_LA_RUPTURE),
      ),
    ).toEqual([expect.objectContaining({ libelle: 'S ≥ 400' })]);
  });

  it('recalcule la feuille des loyers et reconnaît la feuille juste', () => {
    const corrige = fiche.corrigeDeFeuille(COURS, 'b1-07-a3-tableur-bail');
    const annees = termes((annee) => annee, 2, 8);

    fiche.attendreLaFeuille(corrige, {
      C2: [loyer(1)],
      ...Object.fromEntries(
        annees.flatMap((annee) => [
          [
            `B${annee + 1}`,
            annee === 2 ? [loyer(2), 9000 * 0.04] : [loyer(annee), loyer(2)],
          ],
          [`C${annee + 1}`, [cumulDe(loyer)(annee), loyer(annee)]],
        ]),
      ),
    });
    expect(
      corrigerFeuille(corrige, {
        C2: '=B2',
        ...Object.fromEntries(
          annees.flatMap((annee) => [
            [`B${annee + 1}`, `=B${annee}*(1+$F$1)`],
            [`C${annee + 1}`, `=C${annee}+B${annee + 1}`],
          ]),
        ),
      }).score,
    ).toBe(1);
  });

  it('recalcule les résultats intermédiaires des exemples guidés', () => {
    const rangDeLaChaine = suites.premierRangOu(chaine, depasse(1500), 0);
    const moisDuProjecteur = suites.premierRangOu(
      cumulDe(versement),
      atteint(450),
      1,
    );
    const locations = geometrique(500, 1.15, 0);

    expect(moisDuProjecteur).toBe(5);
    attendreLesCalculs(COURS_B1_07, [
      `≈ ${enFrancais(chaine(rangDeLaChaine - 1), 0)}`,
      `≈ ${enFrancais(chaine(rangDeLaChaine), 0)}`,
      `2025 + ${rangDeLaChaine} = ${2025 + rangDeLaChaine}`,
      `${termes(versement, 1, 5).join(' €, ')} €`,
      `${cumulDe(versement)(4)} € ne suffisent pas`,
      `${cumulDe(versement)(5)} € suffisent`,
      `N = 1, U = ${enFrancais(locations(1), 0)}. N = 2, U = ${enFrancais(locations(2), 2)}. N = 3, U ≈ ${enFrancais(locations(3), 2)}. N = 4, U ≈ ${enFrancais(locations(4), 2)}`,
    ]);
  });

  it('recalcule les réponses à la mission données au formateur', () => {
    const anneeDuBudget = suites.premierRangOu(
      cumulDe(loyer),
      depasse(50000),
      1,
    );

    expect(anneeDuBudget).toBe(6);
    const cagnotte = arithmetique(40, 15, 0);
    const collectes = cumulDe(arithmetique(50, 10, 1));
    attendreLesCalculs(COURS_B1_07, [
      `trop petite en ${2025 + RANG_DU_CLUB}`,
      `${enFrancais(cumulDe(loyer)(5), 2)} € la cinquième`,
      `${enFrancais(cumulDe(loyer)(6), 2)} € la sixième`,
      `${termes(cagnotte, 0, 3).join(', ')}, puis 100`,
      `${cagnotte(4)} € après 4 semaines, ${cagnotte(5)} € après 5`,
      termes(geometrique(3, 2, 0), 0, 4).join(', '),
      termes(collectes, 1, 3).join(', puis '),
      `${termes(arithmetique(50, 20, 0), 0, 3).join(', ')}. À 90`,
      `${termes(geometrique(17, 2, 0), 0, 2).join(', ')}. À 68`,
      `treize passages donnent ${arithmetique(14, 14, 0)(13)}`,
    ]);
  });

  it('dessine des suites qui franchissent leur limite au rang annoncé', () => {
    const visiteurs = arithmetique(70, 25, 0);
    const recettes = arithmetique(20, 10, 1);
    const points = arithmetique(44, 24, 0);

    expect(seriesDe('B1-07-A2-02-GRAPHE-SEUIL')).toEqual([
      termes(visiteurs, 0, 5),
      termes(() => 160, 0, 5),
    ]);
    expect(suites.premierRangOu(visiteurs, depasse(160), 0)).toBe(4);
    expect(seriesDe('B1-07-A3-02-GRAPHE-CUMUL')).toEqual([
      termes(recettes, 1, 5),
      termes(cumulDe(recettes), 1, 5),
    ]);
    expect(suites.premierRangOu(cumulDe(recettes), depasse(120), 1)).toBe(4);
    expect(seriesDe('B1-07-A4-02-GRAPHE-PASSAGES')).toEqual([
      termes(points, 0, 4),
      termes(() => 130, 0, 4),
    ]);
    expect(suites.premierRangOu(points, atteint(130), 0)).toBe(4);
  });
});
