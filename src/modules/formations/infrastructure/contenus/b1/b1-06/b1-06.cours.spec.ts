import {
  attendreLesCalculs,
  decrireUnCoursAAnnale,
  texteDeLAnnale,
} from '../../../../../../../test/helpers/formations/cours/corrige/cours-a-annale';
import * as suites from '../../../../../../../test/helpers/formations/cours/corrige/suites-de-cours';
import * as feuille from '../../../../../../../test/helpers/formations/cours/feuille-de-cours';
import * as fiche from '../../../../../../../test/helpers/formations/cours/fiche-de-cours';
import { COURS_B1_06 } from './b1-06.cours';

const { arithmetique, geometrique, enFrancais, sommeDesTermes: somme } = suites;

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

const avantageDeB = (ecart: number): string =>
  `La proposition B, de ${enFrancais(ecart, 2)} €`;

const hausseCumulee = (taux: number, fois: number): string =>
  `${enFrancais(((1 + taux) ** fois - 1) * 100, 0)} %`;

const DONNEES_DES_ECRANS = {
  'B1-06-A1-02-MISSION': '240 | 2025 | 35 | 1 200 € | 5 % | 2045',
  'B1-06-A2-01-QUESTION': '12 | 5',
  'B1-06-A2-04-EXEMPLE': '18 | 4 | 11 | 62',
  'B1-06-A2-05-EXERCICE': '240 | 2025 | 35 | 2033',
  'B1-06-A2-06-CAS-NEUF': '6 300 € | 450 €',
  'B1-06-A3-04-EXEMPLE': '2 500 | 8 % | 1,08 | 3 673',
  'B1-06-A3-05-EXERCICE': '1 200 € | 2025 | 5 % | 2035',
  'B1-06-A3-06-CAS-NEUF': '8 000 € | 15 % | 3',
  'B1-06-A4-04-EXEMPLE':
    '60 € | 15 € | 20 % | 6 | 60 | 1 | 1,2 | 9,92992 | 595,80 | 135 | 2 | 97,5 | 585',
  'B1-06-A4-05-EXERCICE': '15 | 3 | 400 € | 10 %',
};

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
  'b1-06-a2-vote-trois': String(12 + 3 * 5),
  'b1-06-a2-vote-quarante': '12 + 40 × 5',
  'b1-06-a2-nature': 'Arithmétique de raison 35',
  'b1-06-a2-formule': 'uₙ = 240 + 35 × n',
  'b1-06-a2-neuf-formule': 'vₙ = 6 300 − 450 × (n − 1)',
  'b1-06-a2-neuf-reconnaitre': 'Arithmétique de raison 7',
  'b1-06-a3-vote-coefficient': enFrancais(1 + 0.04, 2),
  'b1-06-a3-vote-theo': `Environ ${hausseCumulee(0.05, 10)}`,
  'b1-06-a3-nature': 'Géométrique de raison 1,05',
  'b1-06-a3-formule': 'pₙ = 1 200 × 1,05ⁿ',
  'b1-06-a3-neuf-raison': enFrancais(1 - 0.15, 2),
  'b1-06-a3-neuf-reconnaitre': 'Arithmétique',
  'b1-06-a4-vote-total': `${100 + 120 + 140} €`,
  'b1-06-a4-vote-compter': String(6 - 0 + 1),
  'b1-06-a4-formule-lots': '400 × (1 − 1,1⁸) ÷ (1 − 1,1)',
  'b1-06-a4-annale-nature-a': 'Arithmétique de raison 10',
  'b1-06-a4-annale-formule-a': 'aₙ = 200 + 10 × (n − 1)',
  'b1-06-a4-annale-nature-b': 'Géométrique de raison 1,06',
  'b1-06-a4-annale-formule-b': 'bₙ = 180 × 1,06ⁿ⁻¹',
  'b1-06-a4-annale-choix': avantageDeB(ecartDesTotaux(10)),
  'b1-06-r-ajouter': 'Arithmétique de raison 9',
  'b1-06-r-taux': 'Géométrique de raison 1,03',
  'b1-06-r-reconnaitre': 'Géométrique de raison 3',
  'b1-06-r-depart-zero': String(arithmetique(10, 3, 0)(4)),
  'b1-06-r-depart-un': String(arithmetique(10, 3, 1)(4)),
  'b1-06-r-puissance': String(geometrique(5, 2, 0)(3)),
  'b1-06-r-baisse': enFrancais(1 - 0.2, 1),
  'b1-06-r-decroit': 'Elle décroît',
  'b1-06-r-deux-hausses': hausseCumulee(0.1, 2),
  'b1-06-r-compter': String(9 - 3 + 1),
  'b1-06-r-somme': String(somme(arithmetique(10, 5, 1), 1, 5)),
  'b1-06-r-cumul': 'La somme des cinq termes',
} as const;

const piegesDe = (id: string) =>
  fiche
    .votesDuContenu(COURS_B1_06)
    .find((vote) => vote.id === id)
    ?.options.filter(({ confusion }) => confusion !== null)
    .map(({ libelle, confusion }) => [libelle, confusion]);

const seriesDe = (screenId: string): readonly (readonly number[])[] => {
  const { series, source } = feuille.proprietesV2(COURS_B1_06, screenId);

  expect(source).toContain('Données fictives');
  return (series as readonly { readonly values: readonly number[] }[]).map(
    ({ values }) => values,
  );
};

const rangs = (nombre: number): number[] =>
  Array.from({ length: nombre }, (_, rang) => rang);

describe('B106-1 · le cours se recalcule', () => {
  decrireUnCoursAAnnale(COURS_B1_06, {
    enonce: ENONCE_OFFICIEL,
    donnees: DONNEES_DES_ECRANS,
    jugements: JUGEMENTS,
    numeriques: {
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
    },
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

  it('nomme les deux totaux de l’annale comme une étape ajoutée', () => {
    const annale = texteDeLAnnale(COURS_B1_06);

    ['A', 'B'].forEach((proposition) =>
      expect(annale).toContain(
        `Étape ajoutée par le cours : combien coûte en tout la proposition ${proposition} pendant 10 ans ?`,
      ),
    );
  });

  it('recalcule les résultats intermédiaires des exemples guidés', () => {
    const premiere = arithmetique(60, 15, 1);
    const seconde = geometrique(60, 1.2, 1);
    const totalDeLaPremiere = somme(premiere, 1, 6);
    const totalDeLaSeconde = somme(seconde, 1, 6);

    attendreLesCalculs(COURS_B1_06, [
      `= ${enFrancais(premiere(6), 0)} €`,
      `soit 6 × ${enFrancais(totalDeLaPremiere / 6, 1)} = ${enFrancais(totalDeLaPremiere, 0)} €`,
      `soit 60 × ${enFrancais(totalDeLaSeconde / 60, 5)} ≈ ${enFrancais(totalDeLaSeconde, 2)} €`,
      `= ${enFrancais(totalDeLaSeconde - totalDeLaPremiere, 2)}`,
      `≈ ${enFrancais(geometrique(2500, 1.08, 1)(6), 0)} visites`,
    ]);
  });

  it('recalcule les réponses à la mission données au formateur', () => {
    const notes = COURS_B1_06.ecrans.map((ecran) => ecran.notes).join(' ');

    expect(notes).toContain(`= ${enFrancais(club(20), 0)} adhérents`);
    expect(notes).toContain(`≈ ${enFrancais(somme(logiciel, 0, 9), 2)} €`);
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
