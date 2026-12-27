import type { ContenuDeCours } from '../../../../domain/cours/stockage/CoursStocke';
import * as moteur from '../../briques';
import { GRAVURE_DE_FIBONACCI as GRAVURE_DE_L_ACCROCHE } from '../../gravures';
import { DONNEES_FICTIVES } from '../b1-01/b1-01.donnees';
import { ACTE_5 } from './b1-06.acte-5';
import {
  CONCEPTS_DU_COURS,
  DERNIER_TERME,
  NATURE,
  NOMBRE_DE_TERMES,
  RANG,
  SENS,
  TAUX,
  TAUX_ADDITIONNES,
} from './b1-06.donnees';

const COURS_ARITHMETIQUE = 'B1-06-A2-03-COURS';
const COURS_GEOMETRIQUE = 'B1-06-A3-03-COURS';
const COURS_SOMMES = 'B1-06-A4-03-COURS';
const SOURCE_DES_EXEMPLES = 'Exemple de cours, données fictives.';

const ENONCE_DE_L_ANNALE = [
  'BTS Comptabilité et gestion, Métropole, 13 mai 2019, exercice 2, partie B : énoncé officiel. Dans les questions, les phrases entre guillemets sont celles du sujet ; le reste est ajouté par le cours.',
  'Un formulaire est présent à la fin de cette partie.',
  'Afin d’assurer son appartement, le couple compare deux propositions :',
  'Proposition A : le montant de l’assurance est de 200 euros la première année puis augmente de 10 euros par an,',
  'Proposition B : le montant de l’assurance est de 180 euros la première année puis augmente de 6 % par an.',
  'On note aₙ le montant de l’assurance avec la proposition A et bₙ celui avec la proposition B la n-ième année. Ainsi a₁ = 200 et b₁ = 180.',
  'Formulaire. Somme des termes d’une suite arithmétique : u₁ + u₂ + … + uₙ = n × (u₁ + uₙ)/2.',
  'Somme des termes d’une suite géométrique où q est la raison de la suite et q ≠ 1 : u₁ + u₂ + … + uₙ = u₁ × (1 − qⁿ)/(1 − q).',
].join('\n');

const ACTE_1: moteur.Acte = [
  moteur.ecranV2(
    {
      screenId: 'B1-06-A1-01-ACCROCHE',
      titre: 'Suites arithmétiques et géométriques',
      diffusion: 'catalogue',
      dureeMinutes: 1,
      concepts: ['suite-arithmetique', 'suite-geometrique'],
      notes: moteur.puces(
        'Écrire au tableau l’adresse et le code de séance.',
        'Annoncer le chemin de chaque notion : on essaie, on comprend, on refait sur un cas neuf.',
        'Annoncer les deux pauses de 15 minutes, après l’acte 2 et après l’acte 3.',
        'Raconter : au XIIIᵉ siècle, Fibonacci compte des couples de lapins mois après mois. Chaque nombre se calcule à partir des précédents : c’est l’idée d’une suite.',
      ),
    },
    'hero',
    {
      title: 'Suites arithmétiques et géométriques',
      subtitle:
        'On ajoute chaque année le même montant, ou le même pourcentage. Où arrive-t-on ? Et combien a-t-on payé en tout ?',
      bgImage: GRAVURE_DE_L_ACCROCHE.chemins[0],
      bgImageAlt:
        'Page manuscrite du Liber abbaci de Leonardo Fibonacci, avec une colonne de nombres dans la marge',
    },
  ),
  {
    screenId: 'B1-06-A1-02-MISSION',
    titre: 'Votre mission : prévoir les prochaines années',
    diffusion: 'seance',
    brique: 'fp-pro',
    dureeMinutes: 6,
    concepts: ['suite-arithmetique', 'suite-geometrique', 'somme-de-termes'],
    notes: moteur.puces(
      'Lecture à voix haute (1 min), 4 min d’écriture individuelle, 1 min de mise en commun au pupitre.',
      'Faire souligner « 35 adhérents de plus » et « 5 % de plus » : l’un s’ajoute, l’autre se multiplie.',
      'Question 2 : ne pas trancher, c’est la deuxième notion.',
      'Papier : trois lignes d’écriture dans le livret.',
    ),
    proprietes: {
      metier:
        'Alternant·e assistant·e de gestion — Partie Libre (boutiques-bars à jeux, 40 salariés, Nantes)',
      situation: [
        'Lundi, 9 h. Inès Marchal, la gérante, prépare les prochaines années.',
        'Club de Nantes : 240 adhérents en 2025, et 35 adhérents de plus chaque année.',
        'Logiciel de caisse : 1 200 € en 2025, et 5 % de plus chaque année.',
        'Théo affirme : « 5 % par an pendant dix ans, cela fait 50 % de plus. »',
        DONNEES_FICTIVES,
      ].join('\n'),
      geste: null,
      consequence: null,
      questionsLibres: [
        {
          id: 'b1-06-a1-mission:club',
          question:
            'Comment trouver l’effectif du club en 2045 sans écrire vingt lignes ?',
          placeholder: 'Je partirais de…',
        },
        {
          id: 'b1-06-a1-mission:theo',
          question: 'Théo a-t-il raison ?',
          placeholder: 'Oui ou non, parce que…',
        },
        {
          id: 'b1-06-a1-mission:total',
          question:
            'Inès demande ce que le logiciel coûtera en tout sur dix ans. Que faut-il calculer ?',
          placeholder: 'Il faut…',
        },
      ],
    },
  },
];

const ACTE_2: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-06-A2-01-QUESTION',
      titre: 'Vote : la carte de fidélité',
      dureeMinutes: 4,
      concepts: ['suite-arithmetique'],
      notes: moteur.puces(
        'Correction de « 27 » : 12, puis 17, 22 et 27.',
        'Correction de « 12 + 40 × 5 » : quarante visites, quarante fois 5 points.',
      ),
    },
    [
      moteur.vote(
        'b1-06-a2-vote-trois',
        'suite-arithmetique',
        false,
        'Une carte de fidélité part avec 12 points et gagne 5 points à chaque visite. Combien de points après 3 visites ?',
        '27',
        [
          ['22', RANG],
          ['32', RANG],
        ],
      ),
      moteur.vote(
        'b1-06-a2-vote-quarante',
        'suite-arithmetique',
        false,
        'Et après 40 visites, quel calcul va droit au résultat ?',
        '12 + 40 × 5',
        [
          ['12 + 39 × 5', RANG],
          ['12 × 5⁴⁰', NATURE],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-06-A2-02-GRAPHE-JETONS',
      titre: 'Ajouter toujours 15',
      concepts: ['suite-arithmetique'],
    },
    'chart',
    {
      title: 'Ajouter toujours 15',
      caption: 'Jetons dans la réserve, du rang 0 au rang 5',
      kind: 'line',
      unit: 'jetons',
      labels: ['0', '1', '2', '3', '4', '5'],
      series: [
        { label: 'Jetons', values: [50, 65, 80, 95, 110, 125], tone: 'ink' },
      ],
      formula: 'u₀ = 50 et r = 15',
      reading:
        'Les points sont alignés : d’un rang au suivant, on monte toujours de 15.',
      source: SOURCE_DES_EXEMPLES,
      description:
        'Six points alignés, du rang 0 au rang 5 : 50, 65, 80, 95, 110 et 125 jetons.',
    },
    'Question : « Combien de marches entre le rang 0 et le rang 5 ? » Cinq, et non six.',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_ARITHMETIQUE,
      titre: 'Cours : la suite arithmétique',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['suite-arithmetique'],
      notes: moteur.puces(
        'Faire lire uₙ à voix haute : « u indice n », le terme de rang n.',
        'Faire montrer les étapes sur le graphique : de u₁ à u₅, il y en a quatre.',
      ),
    },
    'lesson',
    {
      title: 'La suite arithmétique',
      blocks: [
        {
          kind: 'definition',
          title: 'Ajouter',
          text: 'uₙ est le terme de rang n. On ajoute toujours le même nombre r, la raison. Multiplier toujours par le même nombre, c’est une autre suite : géométrique.',
          formula: 'uₙ₊₁ = uₙ + r',
        },
        {
          kind: 'property',
          title: 'Terme de rang n',
          text: 'Du premier terme au rang n, on compte les étapes : on ajoute r à chacune.',
          formula: 'uₙ = u₀ + n × r\nuₙ = u₁ + (n − 1) × r',
        },
      ],
    },
  ),
  moteur.exempleGuide(
    {
      screenId: 'B1-06-A2-04-EXEMPLE',
      titre: 'Exemple guidé : les consoles réparées au Mans',
      dureeMinutes: 4,
      concepts: ['suite-arithmetique'],
    },
    {
      id: 'b1-06-a2-exemple-consoles',
      enonce: `La boutique du Mans répare 18 consoles en janvier (u₁), puis 4 de plus chaque mois. Combien en répare-t-elle en décembre ? ${DONNEES_FICTIVES}`,
      etapes: [
        {
          id: 'nature',
          intitule: 'La nature',
          raisonnement:
            'On ajoute 4 chaque mois : la suite est arithmétique, de raison 4.',
          invite: 'Que fait-on pour passer d’un mois au suivant ?',
        },
        {
          id: 'etapes',
          intitule: 'Les étapes',
          raisonnement:
            'Janvier est le rang 1, décembre le rang 12 : 12 − 1 = 11 étapes.',
          invite: 'Combien d’étapes de janvier à décembre ?',
        },
        {
          id: 'formule',
          intitule: 'La formule',
          raisonnement: 'La suite part de u₁ : uₙ = 18 + (n − 1) × 4.',
          invite: 'Comment s’écrit uₙ ?',
        },
        {
          id: 'terme',
          intitule: 'Le terme',
          raisonnement: 'u₁₂ = 18 + 11 × 4 = 62 consoles en décembre.',
          invite: 'Que vaut u₁₂ ?',
        },
      ],
    },
    'S’arrêter sur l’étape 2 : faire compter sur les doigts de janvier à mars, deux étapes.',
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-06-A2-05-EXERCICE',
      titre: 'Exercice 1 — Les adhérents du club de Nantes',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 8,
      concepts: ['suite-arithmetique'],
      notes: moteur.puces(
        'Faire écrire la correspondance entre l’année et le rang avant de calculer.',
        'Papier : exercice 1 du livret.',
      ),
      proprietes: {
        intitule: 'Exercice 1 — Les adhérents du club de Nantes',
        consigne: `Le club de Nantes compte 240 adhérents en 2025, puis 35 de plus chaque année. On note uₙ l’effectif de l’année 2025 + n : u₀ est l’effectif de 2025. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b1-06-a2-nature',
            'suite-arithmetique',
            true,
            'Quelle est la nature de la suite (uₙ) ?',
            'Arithmétique de raison 35',
            [
              ['Géométrique de raison 35', NATURE],
              ['Géométrique de raison 1,35', NATURE],
            ],
          ),
          moteur.numerique(
            'b1-06-a2-rang-trois',
            'suite-arithmetique',
            'Combien vaut u₃ ?',
            'adhérents',
            345,
            moteur.TOLERANCE_NULLE,
            '345',
            [
              [310, RANG],
              [380, RANG],
            ],
          ),
          moteur.vote(
            'b1-06-a2-formule',
            'suite-arithmetique',
            true,
            'Quelle formule donne uₙ ?',
            'uₙ = 240 + 35 × n',
            [
              ['uₙ = 240 + 35 × (n − 1)', RANG],
              ['uₙ = 240 × 35ⁿ', NATURE],
            ],
          ),
          moteur.numerique(
            'b1-06-a2-annee',
            'suite-arithmetique',
            'Combien d’adhérents le club compte-t-il en 2033 ?',
            'adhérents',
            520,
            moteur.TOLERANCE_NULLE,
            '520',
            [
              [485, RANG],
              [555, RANG],
            ],
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: [
        'Revenir à la question 1 de la mission : en 2045, le rang est 20, donc 240 + 20 × 35 = 940 adhérents.',
      ],
    },
    [
      [
        'b1-06-a2-nature',
        'Chaque année, on ajoute 35 : la suite est arithmétique, de raison 35.',
      ],
      ['b1-06-a2-rang-trois', 'Trois étapes depuis u₀ : 240 + 3 × 35 = 345.'],
      [
        'b1-06-a2-formule',
        'La suite part de u₀ : au rang n, on a ajouté 35 exactement n fois. Avec n − 1, le rang 0 donnerait 205 adhérents.',
      ],
      [
        'b1-06-a2-annee',
        '2033 − 2025 = 8 : le rang est 8. 240 + 8 × 35 = 520.',
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-06-A2-06-CAS-NEUF',
      titre: 'Cas neuf : l’avance d’Angers',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 7,
      concepts: ['suite-arithmetique'],
      notes: moteur.puces(
        'Papier : cas neuf 1 du livret.',
        'Transition : « Et si on ajoute un pourcentage au lieu d’un montant ? »',
      ),
      proprietes: {
        intitule: 'Cas neuf : l’avance d’Angers',
        consigne: `La boutique d’Angers rembourse une avance. Il reste 6 300 € à payer en janvier (v₁), puis 450 € de moins chaque mois. On note vₙ ce qu’il reste à payer le n-ième mois. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b1-06-a2-neuf-formule',
            'suite-arithmetique',
            true,
            'Quelle formule donne vₙ ?',
            'vₙ = 6 300 − 450 × (n − 1)',
            [
              ['vₙ = 6 300 − 450 × n', RANG],
              ['vₙ = 6 300 × (−450)ⁿ⁻¹', NATURE],
            ],
          ),
          moteur.numerique(
            'b1-06-a2-neuf-septembre',
            'suite-arithmetique',
            'Combien reste-t-il à payer en septembre ?',
            '€',
            2700,
            moteur.TOLERANCE_NULLE,
            '2 700',
            [
              [2250, RANG],
              [3150, RANG],
            ],
          ),
          moteur.vote(
            'b1-06-a2-neuf-reconnaitre',
            'suite-arithmetique',
            true,
            'Les ventes de dés passent de 12 à 19, puis à 26, puis à 33. Quelle est la suite ?',
            'Arithmétique de raison 7',
            [
              ['Géométrique de raison 7', NATURE],
              ['Ni arithmétique ni géométrique', NATURE],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b1-06-a2-neuf-formule',
        'La suite part de v₁ : au n-ième mois, on a retiré 450 € n − 1 fois. La raison est −450.',
      ],
      [
        'b1-06-a2-neuf-septembre',
        'Septembre est le neuvième mois, donc huit étapes : 6 300 − 8 × 450 = 2 700.',
      ],
      [
        'b1-06-a2-neuf-reconnaitre',
        '19 − 12 = 7, 26 − 19 = 7 et 33 − 26 = 7 : la différence est toujours la même.',
      ],
    ],
  ),
];

const ACTE_3: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-06-A3-01-QUESTION',
      titre: 'Vote : la phrase de Théo',
      dureeMinutes: 4,
      concepts: ['suite-geometrique'],
      notes: moteur.puces(
        'Correction de « 1,04 » : 100 % et 4 % de plus.',
        'Correction de « Environ 63 % » : chaque hausse porte sur un prix déjà monté. À la calculatrice, 1,05¹⁰ ≈ 1,63.',
      ),
    },
    [
      moteur.vote(
        'b1-06-a3-vote-coefficient',
        'suite-geometrique',
        false,
        'Un loyer augmente de 4 % par an. Par quel nombre le multiplie-t-on chaque année ?',
        '1,04',
        [
          ['0,04', TAUX],
          ['4', TAUX],
        ],
      ),
      moteur.vote(
        'b1-06-a3-vote-theo',
        'suite-geometrique',
        false,
        'Théo : « 5 % par an pendant dix ans, cela fait 50 % de plus. » Quelle est la vraie hausse ?',
        'Environ 63 %',
        [
          ['50 %', TAUX_ADDITIONNES],
          ['Environ 55 %', RANG],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-06-A3-02-GRAPHE-ABONNES',
      titre: 'Multiplier toujours par 1,5',
      concepts: ['suite-geometrique'],
    },
    'chart',
    {
      title: 'Multiplier toujours par 1,5',
      caption: 'Abonnés à la chaîne vidéo, du rang 0 au rang 4',
      kind: 'line',
      unit: 'abonnés',
      labels: ['0', '1', '2', '3', '4'],
      series: [
        { label: 'Abonnés', values: [160, 240, 360, 540, 810], tone: 'teal' },
      ],
      formula: 'u₀ = 160 et q = 1,5',
      reading:
        'Les points ne sont plus alignés : la courbe se redresse, chaque hausse dépasse la précédente.',
      source: SOURCE_DES_EXEMPLES,
      description:
        'Cinq points sur une courbe qui se redresse, du rang 0 au rang 4 : 160, 240, 360, 540 et 810 abonnés.',
    },
    'Question : « De combien monte-t-on à chaque étape ? » De 80, puis 120, 180 et 270 : jamais le même nombre.',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_GEOMETRIQUE,
      titre: 'Cours : la suite géométrique',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['suite-geometrique'],
      notes: moteur.puces(
        'Faire comparer avec la première notion : même compte des étapes, une puissance au lieu d’un produit.',
      ),
    },
    'lesson',
    {
      title: 'La suite géométrique',
      blocks: [
        {
          kind: 'definition',
          title: 'Multiplier',
          text: 'On multiplie toujours par le même nombre q, la raison.',
          formula: 'uₙ₊₁ = uₙ × q',
        },
        {
          kind: 'property',
          title: 'Terme de rang n',
          text: 'L’exposant est le nombre d’étapes depuis le premier terme.',
          formula: 'uₙ = u₀ × qⁿ\nuₙ = u₁ × qⁿ⁻¹',
        },
        {
          kind: 'property',
          title: 'Hausse ou baisse',
          text: 'Un taux t répété donne une suite géométrique. Les taux ne s’additionnent pas. Une baisse retire : q < 1, ou r < 0 si la suite est arithmétique.',
          formula: 'hausse de t : q = 1 + t\nbaisse de t : q = 1 − t',
        },
      ],
    },
  ),
  moteur.exempleGuide(
    {
      screenId: 'B1-06-A3-04-EXEMPLE',
      titre: 'Exemple guidé : les visites du site de Tours',
      dureeMinutes: 4,
      concepts: ['suite-geometrique'],
    },
    {
      id: 'b1-06-a3-exemple-visites',
      enonce: `Le site de Tours reçoit 2 500 visites en janvier (v₁), puis 8 % de plus chaque mois. Combien en reçoit-il en juin ? ${DONNEES_FICTIVES}`,
      etapes: [
        {
          id: 'raison',
          intitule: 'La raison',
          raisonnement:
            'Ajouter 8 %, c’est multiplier par 1 + 0,08 = 1,08. La suite est géométrique, de raison 1,08.',
          invite: 'Par quoi multiplie-t-on chaque mois ?',
        },
        {
          id: 'etapes',
          intitule: 'Les étapes',
          raisonnement: 'De janvier à juin : 6 − 1 = 5 étapes.',
          invite: 'Combien d’étapes de janvier à juin ?',
        },
        {
          id: 'formule',
          intitule: 'La formule',
          raisonnement: 'La suite part de v₁ : vₙ = 2 500 × 1,08ⁿ⁻¹.',
          invite: 'Comment s’écrit vₙ ?',
        },
        {
          id: 'terme',
          intitule: 'Le terme',
          raisonnement:
            'v₆ = 2 500 × 1,08⁵ ≈ 3 673 visites. Additionner cinq fois 8 % donnerait 3 500 : trop peu.',
          invite: 'Que vaut v₆ ?',
        },
      ],
    },
    'S’arrêter sur l’étape 4 : faire taper la puissance à la calculatrice, avec ses touches.',
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-06-A3-05-EXERCICE',
      titre: 'Exercice 2 — Le logiciel de caisse',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 8,
      concepts: ['suite-geometrique'],
      notes: moteur.puces(
        'Calculatrice permise. Faire garder toutes les décimales jusqu’à la fin.',
        'Papier : exercice 2 du livret.',
      ),
      proprietes: {
        intitule: 'Exercice 2 — Le logiciel de caisse',
        consigne: `Le logiciel de caisse coûte 1 200 € en 2025, puis 5 % de plus chaque année. On note pₙ son prix de l’année 2025 + n : p₀ est le prix de 2025. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b1-06-a3-nature',
            'suite-geometrique',
            true,
            'Quelle est la nature de la suite (pₙ) ?',
            'Géométrique de raison 1,05',
            [
              ['Géométrique de raison 0,05', TAUX],
              ['Arithmétique de raison 5', NATURE],
            ],
          ),
          moteur.numerique(
            'b1-06-a3-rang-deux',
            'suite-geometrique',
            'Combien vaut p₂ ?',
            '€',
            1323,
            moteur.DEUX_DECIMALES,
            '1 323',
            [
              [1320, TAUX_ADDITIONNES],
              [1260, RANG],
            ],
          ),
          moteur.vote(
            'b1-06-a3-formule',
            'suite-geometrique',
            true,
            'Quelle formule donne pₙ ?',
            'pₙ = 1 200 × 1,05ⁿ',
            [
              ['pₙ = 1 200 × 1,05ⁿ⁻¹', RANG],
              ['pₙ = 1 200 + 1,05 × n', NATURE],
            ],
          ),
          moteur.numerique(
            'b1-06-a3-dix-ans',
            'suite-geometrique',
            'Combien le logiciel coûte-t-il en 2035 ? Arrondir au centime.',
            '€',
            1954.67,
            moteur.DEUX_DECIMALES,
            '1 954,67',
            [
              [1800, TAUX_ADDITIONNES],
              [1861.59, RANG],
            ],
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: [
        'Revenir à la phrase de Théo : 1,05¹⁰ ≈ 1,63, soit environ 63 % de plus en dix ans, et non 50 %.',
      ],
    },
    [
      [
        'b1-06-a3-nature',
        'Ajouter 5 %, c’est multiplier par 1 + 0,05 = 1,05. 0,05 est le taux, pas la raison.',
      ],
      [
        'b1-06-a3-rang-deux',
        '1 200 × 1,05² = 1 323. Ajouter deux fois 5 % de 1 200 donne 1 320 : la seconde hausse porte sur 1 260.',
      ],
      [
        'b1-06-a3-formule',
        'La suite part de p₀ : au rang n, on a multiplié n fois par 1,05.',
      ],
      [
        'b1-06-a3-dix-ans',
        '2035 − 2025 = 10 : le rang est 10. 1 200 × 1,05¹⁰ ≈ 1 954,67.',
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-06-A3-06-CAS-NEUF',
      titre: 'Cas neuf : la borne d’arcade',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 7,
      concepts: ['suite-geometrique'],
      notes: moteur.puces(
        'Papier : cas neuf 2 du livret.',
        'Transition : « On connaît le prix de chaque année. Combien paie-t-on en tout ? »',
      ),
      proprietes: {
        intitule: 'Cas neuf : la borne d’arcade',
        consigne: `Une borne d’arcade est achetée 8 000 €. Elle perd 15 % de sa valeur chaque année. On note wₙ sa valeur après n années : w₀ est le prix d’achat. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b1-06-a3-neuf-raison',
            'suite-geometrique',
            true,
            'Quelle est la raison de la suite (wₙ) ?',
            '0,85',
            [
              ['1,15', SENS],
              ['0,15', TAUX],
            ],
          ),
          moteur.numerique(
            'b1-06-a3-neuf-trois-ans',
            'suite-geometrique',
            'Combien vaut la borne après 3 ans ?',
            '€',
            4913,
            moteur.DEUX_DECIMALES,
            '4 913',
            [
              [4400, TAUX_ADDITIONNES],
              [5780, RANG],
            ],
          ),
          moteur.vote(
            'b1-06-a3-neuf-reconnaitre',
            'suite-geometrique',
            true,
            'Une entrée passe de 40 € à 44 €, puis à 48 €. Quelle est la suite ?',
            'Arithmétique',
            [
              ['Géométrique', NATURE],
              ['Ni arithmétique ni géométrique', NATURE],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b1-06-a3-neuf-raison',
        'Perdre 15 %, c’est garder 85 % : 1 − 0,15 = 0,85. Multiplier par 1,15 ferait monter la valeur.',
      ],
      [
        'b1-06-a3-neuf-trois-ans',
        '8 000 × 0,85³ = 4 913. Retirer trois fois 15 % de 8 000 donne 4 400 : la baisse porte chaque année sur ce qui reste.',
      ],
      [
        'b1-06-a3-neuf-reconnaitre',
        '44 − 40 = 4 et 48 − 44 = 4 : la différence est la même. Les quotients changent : 44 ÷ 40 = 1,1 et 48 ÷ 44 ≈ 1,09.',
      ],
    ],
  ),
];

const ACTE_4: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-06-A4-01-QUESTION',
      titre: 'Vote : le dernier mois ou le total ?',
      dureeMinutes: 4,
      concepts: ['somme-de-termes'],
      notes: moteur.puces(
        'Correction de « 360 € » : on additionne les trois mois.',
        'Correction de « 7 » : faire compter 0, 1, 2, 3, 4, 5, 6.',
      ),
    },
    [
      moteur.vote(
        'b1-06-a4-vote-total',
        'somme-de-termes',
        false,
        'Un tournoi rapporte 100 € en mars, 120 € en avril et 140 € en mai. Combien a-t-il rapporté en tout ?',
        '360 €',
        [
          ['140 €', DERNIER_TERME],
          ['260 €', NOMBRE_DE_TERMES],
        ],
      ),
      moteur.vote(
        'b1-06-a4-vote-compter',
        'somme-de-termes',
        false,
        'Du rang 0 au rang 6, combien de termes ?',
        '7',
        [
          ['6', NOMBRE_DE_TERMES],
          ['8', NOMBRE_DE_TERMES],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-06-A4-02-GRAPHE-CUMUL',
      titre: 'Le versement du mois et le total versé',
      concepts: ['somme-de-termes'],
    },
    'chart',
    {
      title: 'Le versement du mois et le total versé',
      caption: 'Quatre versements, 25 € de plus chaque mois',
      kind: 'bars',
      unit: '€',
      labels: ['Mois 1', 'Mois 2', 'Mois 3', 'Mois 4'],
      series: [
        { label: 'Versement du mois', values: [30, 55, 80, 105], tone: 'ink' },
        { label: 'Total versé', values: [30, 85, 165, 270], tone: 'teal' },
      ],
      reading:
        'Le quatrième versement est de 105 €. Le total des quatre versements est de 270 €.',
      source: SOURCE_DES_EXEMPLES,
      description:
        'Deux séries de barres sur quatre mois. Versement du mois : 30, 55, 80 et 105 €. Total versé : 30, 85, 165 et 270 €.',
    },
    'Question : « Quelle barre répond à “combien en tout” ? » La seconde.',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_SOMMES,
      titre: 'Cours : la somme des termes',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['somme-de-termes'],
      notes: moteur.puces(
        'Dire que le sujet d’examen redonne les deux formules : il faut savoir choisir la bonne et compter les termes.',
      ),
    },
    'lesson',
    {
      title: 'La somme des termes',
      blocks: [
        {
          kind: 'property',
          title: 'Suite arithmétique',
          text: 'Nombre de termes, fois la moyenne du premier et du dernier.',
          formula: 'u₁ + u₂ + … + uₙ = n × (u₁ + uₙ) ÷ 2',
        },
        {
          kind: 'property',
          title: 'Suite géométrique',
          text: 'La raison q est différente de 1.',
          formula: 'u₁ + u₂ + … + uₙ = u₁ × (1 − qⁿ) ÷ (1 − q)',
        },
        {
          kind: 'method',
          title: 'Terme ou total',
          text: '« Le dixième mois » demande un terme. « En tout », « pendant dix mois » demandent une somme. Les deux bouts comptent.',
          formula: 'du rang p au rang n : n − p + 1 termes',
        },
      ],
    },
  ),
  moteur.exempleGuide(
    {
      screenId: 'B1-06-A4-04-EXEMPLE',
      titre: 'Exemple guidé : les deux cagnottes',
      dureeMinutes: 5,
      concepts: ['somme-de-termes', 'suite-arithmetique', 'suite-geometrique'],
    },
    {
      id: 'b1-06-a4-exemple-cagnottes',
      enonce: `Deux cagnottes reçoivent 60 € le premier mois. La première reçoit ensuite 15 € de plus chaque mois, la seconde 20 % de plus. Laquelle contient le plus après 6 mois ? ${DONNEES_FICTIVES}`,
      etapes: [
        {
          id: 'dernier',
          intitule: 'Le dernier versement de la première',
          raisonnement: 'Suite arithmétique, 5 étapes : 60 + 5 × 15 = 135 €.',
          invite: 'Combien reçoit la première cagnotte le sixième mois ?',
        },
        {
          id: 'arithmetique',
          intitule: 'Le total de la première',
          raisonnement:
            '6 termes, de 60 à 135 : 6 × (60 + 135) ÷ 2, soit 6 × 97,5 = 585 €.',
          invite: 'Combien contient-elle après 6 mois ?',
        },
        {
          id: 'geometrique',
          intitule: 'Le total de la seconde',
          raisonnement:
            'Suite géométrique de raison 1,2, 6 termes : 60 × (1 − 1,2⁶) ÷ (1 − 1,2), soit 60 × 9,92992 ≈ 595,80 €.',
          invite: 'Combien contient la seconde après 6 mois ?',
        },
        {
          id: 'conclure',
          intitule: 'Comparer les totaux',
          raisonnement:
            '595,80 − 585 = 10,80 : la seconde cagnotte contient 10,80 € de plus.',
          invite: 'Laquelle contient le plus ?',
        },
      ],
    },
    'S’arrêter sur l’étape 3 : à la calculatrice, taper les deux parenthèses.',
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-06-A4-05-EXERCICE',
      titre: 'Exercice 3 — Les tournois sur huit ans',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 8,
      concepts: ['somme-de-termes', 'suite-arithmetique'],
      notes: moteur.puces(
        'Faire souligner dans chaque question « la huitième année » ou « en tout ».',
        'Papier : exercice 3 du livret.',
      ),
      proprietes: {
        intitule: 'Exercice 3 — Les tournois sur huit ans',
        consigne: `Partie Libre organise 15 tournois la première année (t₁), puis 3 de plus chaque année. Le budget des lots est de 400 € la première année (b₁), puis augmente de 10 % par an. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-06-a4-huitieme',
            'suite-arithmetique',
            'Combien de tournois la huitième année ?',
            'tournois',
            36,
            moteur.TOLERANCE_NULLE,
            '36',
            [
              [39, RANG],
              [33, RANG],
            ],
          ),
          moteur.numerique(
            'b1-06-a4-total-tournois',
            'somme-de-termes',
            'Combien de tournois en tout pendant ces huit ans ?',
            'tournois',
            204,
            moteur.TOLERANCE_NULLE,
            '204',
            [
              [36, DERNIER_TERME],
              [168, NOMBRE_DE_TERMES],
            ],
          ),
          moteur.vote(
            'b1-06-a4-formule-lots',
            'somme-de-termes',
            true,
            'Quel calcul donne le budget total des lots pendant ces huit ans ?',
            '400 × (1 − 1,1⁸) ÷ (1 − 1,1)',
            [
              ['400 × 1,1⁷', DERNIER_TERME],
              ['400 × (1 − 1,1⁷) ÷ (1 − 1,1)', NOMBRE_DE_TERMES],
            ],
          ),
          moteur.numerique(
            'b1-06-a4-total-lots',
            'somme-de-termes',
            'Combien vaut le budget total des lots pendant ces huit ans ? Arrondir au centime.',
            '€',
            4574.36,
            moteur.DEUX_DECIMALES,
            '4 574,36',
            [
              [779.49, DERNIER_TERME],
              [3794.87, NOMBRE_DE_TERMES],
            ],
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: [
        'Revenir à la question 3 de la mission : dix prix du logiciel, de 2025 à 2034. 1 200 × (1 − 1,05¹⁰) ÷ (1 − 1,05) ≈ 15 093,47 €.',
      ],
    },
    [
      [
        'b1-06-a4-huitieme',
        'De la première à la huitième année, sept étapes : 15 + 7 × 3 = 36.',
      ],
      [
        'b1-06-a4-total-tournois',
        '8 termes, de 15 à 36 : 8 × (15 + 36) ÷ 2, soit 8 × 25,5 = 204.',
      ],
      [
        'b1-06-a4-formule-lots',
        'Raison 1,1 et 8 termes : l’exposant de la somme est le nombre de termes. 400 × 1,1⁷ est le budget de la seule huitième année.',
      ],
      [
        'b1-06-a4-total-lots',
        '(1 − 1,1⁸) ÷ (1 − 1,1) ≈ 11,43589, puis 400 × 11,43589 ≈ 4 574,36.',
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-06-A4-06-CAS-NEUF',
      titre: 'Annale : l’assurance de l’appartement, Métropole 2019',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 12,
      concepts: ['somme-de-termes', 'suite-arithmetique', 'suite-geometrique'],
      notes: moteur.puces(
        'Conditions d’examen : seul, en silence, calculatrice permise.',
        'Le sujet demande de justifier : faire écrire les calculs sur la copie, la réponse à l’écran ensuite.',
        'Les deux totaux sont une étape ajoutée : dans le sujet, l’étudiant doit y penser seul.',
        'Papier : annale du livret.',
      ),
      proprietes: {
        intitule: 'Annale : l’assurance de l’appartement, Métropole 2019',
        consigne: ENONCE_DE_L_ANNALE,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-06-a4-annale-a3',
            'suite-arithmetique',
            '1. « Étude de la proposition A. » a. « Calculer a₂ puis a₃. » Saisir a₃.',
            '€',
            220,
            moteur.DEUX_DECIMALES,
            '220',
            [
              [210, RANG],
              [230, RANG],
            ],
          ),
          moteur.vote(
            'b1-06-a4-annale-nature-a',
            'suite-arithmetique',
            true,
            '1. b. « Donner la nature de la suite (aₙ) en précisant sa raison. »',
            'Arithmétique de raison 10',
            [
              ['Géométrique de raison 10', NATURE],
              ['Géométrique de raison 1,1', NATURE],
            ],
          ),
          moteur.vote(
            'b1-06-a4-annale-formule-a',
            'suite-arithmetique',
            true,
            '1. c. « Donner, pour tout entier naturel n non nul, aₙ en fonction de n. »',
            'aₙ = 200 + 10 × (n − 1)',
            [
              ['aₙ = 200 + 10 × n', RANG],
              ['aₙ = 200 × 10ⁿ⁻¹', NATURE],
            ],
          ),
          moteur.numerique(
            'b1-06-a4-annale-b3',
            'suite-geometrique',
            '2. « Étude de la proposition B. » a. « Calculer b₂ puis b₃. » Saisir b₃, arrondi au centime.',
            '€',
            202.25,
            moteur.DEUX_DECIMALES,
            '202,25',
            [
              [190.8, RANG],
              [201.6, TAUX_ADDITIONNES],
            ],
          ),
          moteur.vote(
            'b1-06-a4-annale-nature-b',
            'suite-geometrique',
            true,
            '2. b. « Donner la nature de la suite (bₙ) en précisant sa raison. »',
            'Géométrique de raison 1,06',
            [
              ['Géométrique de raison 0,06', TAUX],
              ['Arithmétique de raison 6', NATURE],
            ],
          ),
          moteur.vote(
            'b1-06-a4-annale-formule-b',
            'suite-geometrique',
            true,
            '2. c. « Donner, pour tout entier naturel n non nul, bₙ en fonction de n. »',
            'bₙ = 180 × 1,06ⁿ⁻¹',
            [
              ['bₙ = 180 × 1,06ⁿ', RANG],
              ['bₙ = 180 × 0,06ⁿ⁻¹', TAUX],
              ['bₙ = 180 + 6 × (n − 1)', NATURE],
            ],
          ),
          moteur.numerique(
            'b1-06-a4-annale-total-a',
            'somme-de-termes',
            'Étape ajoutée par le cours : combien coûte en tout la proposition A pendant 10 ans ?',
            '€',
            2450,
            moteur.DEUX_DECIMALES,
            '2 450',
            [
              [290, DERNIER_TERME],
              [2160, NOMBRE_DE_TERMES],
            ],
          ),
          moteur.numerique(
            'b1-06-a4-annale-total-b',
            'somme-de-termes',
            'Étape ajoutée par le cours : combien coûte en tout la proposition B pendant 10 ans ? Arrondir au centime.',
            '€',
            2372.54,
            moteur.DEUX_DECIMALES,
            '2 372,54',
            [
              [304.11, DERNIER_TERME],
              [2068.44, NOMBRE_DE_TERMES],
            ],
          ),
          moteur.vote(
            'b1-06-a4-annale-choix',
            'somme-de-termes',
            true,
            '3. « Quelle proposition est la plus avantageuse si le couple conserve son assurance pendant 10 ans ? Justifier la réponse. Toute trace de recherche, même non aboutie, sera prise en compte. » Et de combien ?',
            'La proposition B, de 77,46 €',
            [
              ['La proposition A, de 14,11 €', DERNIER_TERME],
              ['La proposition B, de 91,56 €', NOMBRE_DE_TERMES],
            ],
          ),
        ],
      },
    },
    {
      minutes: 3,
      notes: [
        'S’arrêter sur le choix : la dixième année, B coûte plus cher que A ; sur dix ans, B reste moins chère.',
        'Faire lire la phrase attendue : on compare deux totaux, on conclut par une phrase.',
      ],
    },
    [
      ['b1-06-a4-annale-a3', 'a₂ = 200 + 10 = 210, puis a₃ = 210 + 10 = 220.'],
      [
        'b1-06-a4-annale-nature-a',
        'On ajoute 10 € chaque année : arithmétique, de raison 10.',
      ],
      [
        'b1-06-a4-annale-formule-a',
        'La suite part de a₁ : n − 1 étapes jusqu’au rang n.',
      ],
      [
        'b1-06-a4-annale-b3',
        'b₂ = 180 × 1,06 = 190,80, puis b₃ = 190,80 × 1,06 ≈ 202,25.',
      ],
      [
        'b1-06-a4-annale-nature-b',
        'Augmenter de 6 %, c’est multiplier par 1 + 0,06 = 1,06.',
      ],
      [
        'b1-06-a4-annale-formule-b',
        'La suite part de b₁ : on a multiplié n − 1 fois par 1,06.',
      ],
      [
        'b1-06-a4-annale-total-a',
        'a₁₀ = 200 + 10 × 9 = 290. Dix termes, de 200 à 290 : 10 × (200 + 290) ÷ 2, soit 10 × 245 = 2 450.',
      ],
      [
        'b1-06-a4-annale-total-b',
        'Dix termes, raison 1,06 : 180 × (1 − 1,06¹⁰) ÷ (1 − 1,06), soit 180 × 13,180795 ≈ 2 372,54.',
      ],
      [
        'b1-06-a4-annale-choix',
        '2 450 − 2 372,54 = 77,46 : la proposition B coûte 77,46 € de moins sur dix ans. 14,11 € est l’écart de la seule dixième année ; 91,56 € est l’écart sur neuf ans.',
      ],
    ],
  ),
];

const REMEDIATIONS: ContenuDeCours['remediations'] = {
  [RANG]: COURS_ARITHMETIQUE,
  [NATURE]: COURS_ARITHMETIQUE,
  [TAUX]: COURS_GEOMETRIQUE,
  [TAUX_ADDITIONNES]: COURS_GEOMETRIQUE,
  [SENS]: COURS_GEOMETRIQUE,
  [NOMBRE_DE_TERMES]: COURS_SOMMES,
  [DERNIER_TERME]: COURS_SOMMES,
};

export const COURS_B1_06 = moteur.coursB1(
  [ACTE_1, ACTE_2, ACTE_3, ACTE_4, ACTE_5],
  REMEDIATIONS,
  [GRAVURE_DE_L_ACCROCHE],
  {
    slug: 'b1-06-suites-arithmetiques-geometriques',
    titre: 'Suites arithmétiques et géométriques',
    gabarit: 'v4',
    concepts: [...CONCEPTS_DU_COURS],
  },
);
