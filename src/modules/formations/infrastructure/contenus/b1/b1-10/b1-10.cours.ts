import type { ContenuDeCours } from '../../../../domain/cours/stockage/CoursStocke';
import { annaleEnParties } from '../../exercices/annale';
import * as moteur from '../../briques';
import { GRAVURE_DE_COURNOT as GRAVURE_DE_L_ACCROCHE } from '../../gravures';
import { DONNEES_FICTIVES } from '../b1-01/b1-01.donnees';
import { ACTE_5 } from './b1-10.acte-5';
import {
  ABSCISSE,
  ARRONDI_AU_DESSUS,
  COLLINE,
  CONCEPTS_DU_COURS,
  COUT_MAL_RETIRE,
  NON_FIGEE,
  PENTE,
  RECETTE_POUR_BENEFICE,
  SANS_PRIX,
  SENS,
  SENS_DE_L_INEGALITE,
  SIGNE,
  SOMMET_DOUBLE,
} from './b1-10.donnees';

const COURS_DE_LA_DROITE = 'B1-10-A2-03-COURS';
const COURS_DU_SOMMET = 'B1-10-A3-03-COURS';
const COURS_DU_BENEFICE = 'B1-10-A4-03-COURS';
const SOURCE_DES_EXEMPLES = 'Données fictives.';

const DECOUPE_DE_L_ANNALE = {
  sujet: {
    sousTitre: `D’après BTS Comptabilité et gestion, Métropole, 16 mai 2025, exercice 1, partie B. Énoncé adapté, non officiel. ${DONNEES_FICTIVES} Demande mensuelle d’une salle de jeux d’évasion, selon le prix d’une partie :`,
    colonnes: [
      'Prix d’une partie, en €, xᵢ',
      '40',
      '60',
      '80',
      '100',
      '120',
      '140',
    ],
    lignes: [
      [
        'Demande mensuelle, en parties, yᵢ',
        '310',
        '268',
        '205',
        '171',
        '112',
        '84',
      ],
    ],
    note: 'Questions 2 à 4 : on ajuste le nuage par la droite y = −2,3x + 400. Question 3 : chiffre d’affaires mensuel, en euros, R(x) = −2,3x² + 400x, pour x de 40 à 140. Question 4 : chaque partie coûte 30 € au gérant, d’où un coût mensuel C(x) = −69x + 12 000.',
  },
  parties: [
    { titre: 'la droite d’ajustement', questions: 2, minutes: 3 },
    { titre: 'la demande selon le prix', questions: 3, minutes: 4 },
    { titre: 'le chiffre d’affaires', questions: 3, minutes: 4 },
    { titre: 'le bénéfice', questions: 2 },
  ],
  correction: [
    'Revenir à l’écran « la demande selon le prix », question 2. c. : à 66 €, il n’y aurait plus que 248 parties.',
    'Comparer au prix de la plus grande recette : payer 30 € par partie pousse à un prix plus haut.',
  ],
};

const ACTE_1: moteur.Acte = [
  moteur.ecranV2(
    {
      screenId: 'B1-10-A1-01-ACCROCHE',
      titre: 'Fixer un prix',
      diffusion: 'catalogue',
      dureeMinutes: 1,
      concepts: ['fonction-affine', 'second-degre'],
      notes: moteur.puces(
        'Écrire au tableau l’adresse et le code de séance.',
        'Deux pauses de 15 minutes : après les actes 2 et 3.',
        'Raconter : en 1838, Cournot décrit la demande par une fonction du prix, puis cherche le prix qui rapporte le plus.',
      ),
    },
    'hero',
    {
      title: 'Fixer un prix',
      subtitle: 'Comment trouver le bon prix par le calcul ?',
      bgImage: GRAVURE_DE_L_ACCROCHE.chemins[0],
      bgImageAlt:
        'Page de titre du livre de Cournot sur les principes mathématiques de la théorie des richesses, 1838',
    },
  ),
  {
    screenId: 'B1-10-A1-02-MISSION',
    titre: 'Votre mission : le prix de la soirée jeux',
    diffusion: 'seance',
    brique: 'fp-pro',
    dureeMinutes: 6,
    concepts: ['fonction-affine', 'second-degre', 'fonctions-economiques'],
    notes: moteur.puces(
      '1 min de lecture, 4 min d’écriture, 1 min de mise en commun.',
      'Question 2 : ne pas trancher.',
      'Papier : trois lignes d’écriture dans le livret.',
    ),
    proprietes: {
      metier:
        'Alternant·e assistant·e de gestion — Partie Libre (boutiques-bars à jeux, 40 salariés, Nantes)',
      situation: [
        'Inès Marchal, la gérante, veut fixer le prix d’entrée des soirées jeux.',
        'À 8 € l’entrée, 90 joueurs sont venus. À 12 €, ils étaient 66.',
        'Théo : « Mettons le prix le plus haut possible, on gagnera plus. »',
        DONNEES_FICTIVES,
      ].join('\n'),
      geste: null,
      consequence: null,
      questionsLibres: [
        {
          id: 'b1-10-a1-mission:demande',
          question:
            'Combien de joueurs viendraient à 9 € ? Comment le calculer ?',
          placeholder: 'À 9 €, je dirais…',
        },
        {
          id: 'b1-10-a1-mission:prix',
          question: 'Théo a-t-il raison ? Pourquoi ?',
          placeholder: 'Théo a…, car…',
        },
        {
          id: 'b1-10-a1-mission:gain',
          question: 'Encaisser le plus, est-ce toujours gagner le plus ?',
          placeholder: 'Non, parce que… / Oui, parce que…',
        },
      ],
    },
  },
];

const ACTE_2: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-10-A2-01-QUESTION',
      titre: 'Vote : une part fixe, une part qui change',
      dureeMinutes: 4,
      concepts: ['fonction-affine'],
      notes: moteur.puces(
        '« 80 € » : 20 + 4 × 15 = 80. Les 20 € ne se paient qu’une fois.',
        '« Il en vient 2 de moins » : le nombre devant x dit ce qui change.',
      ),
    },
    [
      moteur.vote(
        'b1-10-a2-vote-club',
        'fonction-affine',
        false,
        'Un club demande 20 € à l’inscription, puis 15 € par mois. Combien en tout pour 4 mois ?',
        '80 €',
        [
          ['60 €', PENTE],
          ['95 €', PENTE],
        ],
      ),
      moteur.vote(
        'b1-10-a2-vote-baisse',
        'fonction-affine',
        false,
        'Au prix de x euros, il vient 30 − 2x clients. Et si le prix augmente de 1 € ?',
        'Il en vient 2 de moins',
        [
          ['Il en vient 2 de plus', SENS],
          ['Il en vient 30 de moins', PENTE],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-10-A2-02-GRAPHE-DROITE',
      titre: 'Une droite : toujours le même pas',
      concepts: ['fonction-affine'],
    },
    'chart',
    {
      title: 'Une droite : toujours le même pas',
      caption: 'f(x) = −8x + 50, de x = 0 à x = 5',
      kind: 'line',
      labels: ['x = 0', 'x = 1', 'x = 2', 'x = 3', 'x = 4', 'x = 5'],
      series: [
        { label: 'f(x)', values: [50, 42, 34, 26, 18, 10], tone: 'teal' },
      ],
      reading: 'On part de 50, puis on descend de 8 à chaque pas.',
      source: SOURCE_DES_EXEMPLES,
      description:
        'Six points alignés qui descendent, de x = 0 à x = 5 : 50, 42, 34, 26, 18 et 10.',
    },
    'Question : « Où lit-on 50 et −8 dans la formule ? » 50 est seul, −8 est devant x.',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_DE_LA_DROITE,
      titre: 'Cours : la fonction affine',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['fonction-affine'],
      notes: moteur.puces(
        'La droite d’ajustement est une fonction affine.',
        'Tester l’inégalité : 2 < 6, mais −1 > −3 quand on divise par −2.',
      ),
    },
    'lesson',
    {
      title: 'La fonction affine',
      blocks: [
        {
          kind: 'definition',
          title: 'Deux nombres',
          text: 'a : ce qu’on ajoute quand x augmente de 1. b : la valeur pour x = 0. Au tableur, on fige a et b avec des $.',
          formula: 'f(x) = ax + b',
        },
        {
          kind: 'method',
          title: 'Trouver a, puis b',
          text: 'Deux points suffisent :',
          formula: 'a = (y₂ − y₁) ÷ (x₂ − x₁), puis b = y₁ − a × x₁',
        },
        {
          kind: 'property',
          title: 'Résoudre une inégalité',
          text: 'On divise par un nombre négatif : le sens change. Pour « au plus », on arrondit en dessous.',
        },
      ],
    },
  ),
  moteur.exempleGuide(
    {
      screenId: 'B1-10-A2-04-EXEMPLE',
      titre: 'Exemple guidé : le concours de Tours',
      dureeMinutes: 4,
      concepts: ['fonction-affine'],
    },
    {
      id: 'b1-10-a2-exemple-tours',
      enonce: `À 10 € l’entrée, 70 joueurs viennent. À 14 €, ils sont 50. La demande est affine. À quels prix a-t-on au moins 40 joueurs ? ${DONNEES_FICTIVES}`,
      etapes: [
        {
          id: 'pente',
          intitule: 'Trouver a',
          raisonnement: '(50 − 70) ÷ (14 − 10) = −5.',
          invite: 'Que vaut a ?',
        },
        {
          id: 'ordonnee',
          intitule: 'Trouver b',
          raisonnement: '70 + 5 × 10 = 120 : la demande est −5x + 120.',
          invite: 'Que vaut b ?',
        },
        {
          id: 'inequation',
          intitule: 'Écrire l’inégalité',
          raisonnement: '−5x + 120 ≥ 40, donc −5x ≥ −80.',
          invite: 'Quelle inégalité écrire ?',
        },
        {
          id: 'conclusion',
          intitule: 'Conclure',
          raisonnement:
            'On divise par −5, le sens change : x ≤ 16. Il faut 16 € au plus.',
          invite: 'Que devient le sens de l’inégalité ?',
        },
      ],
    },
    'S’arrêter sur l’étape 4 : à 17 €, il ne viendrait que 35 joueurs.',
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-10-A2-05-EXERCICE',
      titre: 'Exercice 1 — La demande de Nantes',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 8,
      concepts: ['fonction-affine'],
      notes: moteur.puces(
        'Faire placer les deux essais sur un repère.',
        'Papier : exercice 1 du livret.',
      ),
      proprietes: {
        intitule: 'Exercice 1 — La demande de Nantes',
        consigne: `À 8 € l’entrée, 90 joueurs viennent. À 12 €, ils sont 66. La demande est affine : D(x) = ax + b. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-10-a2-pente',
            'fonction-affine',
            'Que vaut a ?',
            null,
            -6,
            moteur.TOLERANCE_NULLE,
            '−6',
            [
              [6, SENS],
              [138, PENTE],
            ],
          ),
          moteur.numerique(
            'b1-10-a2-ordonnee',
            'fonction-affine',
            'Que vaut b ?',
            null,
            138,
            moteur.TOLERANCE_NULLE,
            '138',
            [
              [90, PENTE],
              [42, SENS],
            ],
          ),
          moteur.vote(
            'b1-10-a2-seuil',
            'fonction-affine',
            true,
            'À quels prix a-t-on au moins 75 joueurs ?',
            '10,50 € ou moins',
            [
              ['10,50 € ou plus', SENS_DE_L_INEGALITE],
              ['12,50 € ou moins', PENTE],
            ],
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: ['Revenir à la mission : à 9 €, il viendrait 84 joueurs.'],
    },
    [
      ['b1-10-a2-pente', '(66 − 90) ÷ (12 − 8) = −6.'],
      ['b1-10-a2-ordonnee', '90 + 6 × 8 = 138.'],
      [
        'b1-10-a2-seuil',
        '−6x + 138 ≥ 75, donc −6x ≥ −63. Le sens change : x ≤ 10,5.',
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-10-A2-06-CAS-NEUF',
      titre: 'Cas neuf : la facture de l’imprimeur',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 6,
      concepts: ['fonction-affine', 'tableur'],
      notes: moteur.puces(
        'Ici la fonction monte.',
        'Papier : cas neuf 1 du livret.',
        'Transition : « Combien encaisse-t-on ? »',
      ),
      proprietes: {
        intitule: 'Cas neuf : la facture de l’imprimeur',
        consigne: `Un imprimeur demande 240 € pour préparer un jeu, puis 3,20 € par carte. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-10-a2-neuf-facture',
            'fonction-affine',
            'Combien coûtent 500 cartes ?',
            '€',
            1840,
            moteur.DEUX_DECIMALES,
            '1 840',
            [
              [1600, PENTE],
              [120003.2, PENTE],
            ],
          ),
          moteur.numerique(
            'b1-10-a2-neuf-budget',
            'fonction-affine',
            'Avec 1 300 €, combien de cartes au plus ?',
            'cartes',
            331,
            moteur.TOLERANCE_NULLE,
            '331',
            [
              [332, ARRONDI_AU_DESSUS],
              [406, PENTE],
            ],
          ),
          moteur.vote(
            'b1-10-a2-neuf-formule',
            'tableur',
            true,
            'Prix d’une carte en B1, prix de la préparation en B2, nombre de cartes en A5. Quelle formule recopier vers le bas pour la facture ?',
            '=A5*$B$1+$B$2',
            [
              ['=A5*B1+B2', NON_FIGEE],
              ['=A5*$B$2+$B$1', PENTE],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      ['b1-10-a2-neuf-facture', '500 × 3,2 + 240 = 1 840.'],
      [
        'b1-10-a2-neuf-budget',
        '1 300 − 240 = 1 060, puis 1 060 ÷ 3,2 = 331,25 : 331 cartes.',
      ],
      [
        'b1-10-a2-neuf-formule',
        'Les deux prix restent en B1 et B2 grâce aux $.',
      ],
    ],
  ),
];

const ACTE_3: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-10-A3-01-QUESTION',
      titre: 'Vote : le prix qui fait encaisser le plus',
      dureeMinutes: 4,
      concepts: ['second-degre', 'fonctions-economiques'],
      notes: moteur.puces(
        '« 16 € » : 8 places à 2 €.',
        '« 5 € » : 5 places à 5 €, soit 25 €. À 4 € et à 6 € : 24 €.',
      ),
    },
    [
      moteur.vote(
        'b1-10-a3-vote-recette',
        'fonctions-economiques',
        false,
        'Au prix de x euros, on vend 10 − x places. Combien encaisse-t-on à 2 € ?',
        '16 €',
        [
          ['8 €', SANS_PRIX],
          ['10 €', SANS_PRIX],
        ],
      ),
      moteur.vote(
        'b1-10-a3-vote-sommet',
        'second-degre',
        false,
        'Toujours 10 − x places au prix de x euros. À quel prix encaisse-t-on le plus ?',
        '5 €',
        [
          ['25 €', ABSCISSE],
          ['1 €', SANS_PRIX],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-10-A3-02-COURBE-SOMMET',
      titre: 'Une colline, un sommet',
      concepts: ['second-degre'],
    },
    'courbe',
    {
      title: 'Une colline, un sommet',
      figure: COLLINE,
      steps: [
        {
          title: 'Elle monte, puis descend',
          text: 'f(x) = −x² + 12x part de 0, monte, puis redescend à 0 en x = 12.',
        },
        {
          title: 'Elle est symétrique',
          text: 'En x = 4 et en x = 8, même hauteur : 32.',
        },
        {
          title: 'Le sommet est au milieu',
          text: 'Au milieu, x = 6 : la hauteur, 36, est la plus grande.',
          tangent: { x: 6, y: 36, slope: 0, label: 'sommet' },
        },
      ],
    },
    'Question : « Pourquoi le milieu ? » La courbe est la même des deux côtés.',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_DU_SOMMET,
      titre: 'Cours : le sommet',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['second-degre', 'fonctions-economiques'],
      notes: moteur.puces(
        'Deux questions à ne pas mélanger : « à quel prix ? » et « combien d’euros ? ».',
      ),
    },
    'lesson',
    {
      title: 'Le sommet',
      blocks: [
        {
          kind: 'definition',
          title: 'Fonction du second degré',
          text: 'La recette contient x² quand la demande est affine.',
          formula: 'f(x) = ax² + bx + c\nrecette = prix × quantité vendue',
        },
        {
          kind: 'property',
          title: 'Où est le sommet',
          text: 'a négatif : le point le plus haut. a positif : le plus bas.',
          formula: 'x = −b ÷ (2a)',
        },
        {
          kind: 'method',
          title: 'Combien il vaut',
          text: 'On remplace x par la valeur trouvée dans f(x).',
        },
      ],
    },
  ),
  moteur.exempleGuide(
    {
      screenId: 'B1-10-A3-04-EXEMPLE',
      titre: 'Exemple guidé : la recette du Mans',
      dureeMinutes: 4,
      concepts: ['second-degre'],
    },
    {
      id: 'b1-10-a3-exemple-mans',
      enonce: `Au Mans, la recette, en euros, est R(x) = −4x² + 96x, où x est le prix d’entrée. Quel prix donne la plus grande recette ? Combien ? ${DONNEES_FICTIVES}`,
      etapes: [
        {
          id: 'lettres',
          intitule: 'Les lettres',
          raisonnement:
            'a = −4, b = 96. a est négatif : le point le plus haut.',
          invite: 'Que valent a et b ?',
        },
        {
          id: 'sommet',
          intitule: 'Le prix',
          raisonnement: '−96 ÷ (2 × (−4)) = 12 €.',
          invite: 'Que vaut −b ÷ (2a) ?',
        },
        {
          id: 'valeur',
          intitule: 'La recette',
          raisonnement: '−4 × 12² + 96 × 12 = 576 €.',
          invite: 'Que vaut R(x) à ce prix ?',
        },
      ],
    },
    'S’arrêter sur l’étape 3 : le carré porte sur 12, pas sur −4 × 12.',
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-10-A3-05-EXERCICE',
      titre: 'Exercice 2 — La recette d’Angers',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 9,
      concepts: ['second-degre', 'fonctions-economiques'],
      notes: moteur.puces(
        'Faire écrire la recette en mots avant la formule.',
        'Papier : exercice 2 du livret.',
      ),
      proprietes: {
        intitule: 'Exercice 2 — La recette d’Angers',
        consigne: `Au prix de x euros, il vient −5x + 172 joueurs. R(x) est la recette, en euros. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b1-10-a3-formule',
            'fonctions-economiques',
            true,
            'Quelle formule donne R(x) ?',
            '−5x² + 172x',
            [
              ['−5x + 172', SANS_PRIX],
              ['−5x² + 172', SANS_PRIX],
            ],
          ),
          moteur.numerique(
            'b1-10-a3-prix',
            'second-degre',
            'À quel prix la recette est-elle la plus grande ?',
            '€',
            17.2,
            moteur.DEUX_DECIMALES,
            '17,20',
            [
              [34.4, SOMMET_DOUBLE],
              [-17.2, SIGNE],
            ],
          ),
          moteur.numerique(
            'b1-10-a3-recette',
            'second-degre',
            'Combien vaut cette plus grande recette ?',
            '€',
            1479.2,
            moteur.DEUX_DECIMALES,
            '1 479,20',
            [
              [17.2, ABSCISSE],
              [86, SANS_PRIX],
            ],
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: [
        'Revenir à la mission : Théo a tort. Au-delà du sommet, la recette baisse.',
      ],
    },
    [
      [
        'b1-10-a3-formule',
        'x × (−5x + 172) : le prix multiplie les deux termes.',
      ],
      ['b1-10-a3-prix', '−172 ÷ (2 × (−5)) = 17,2.'],
      ['b1-10-a3-recette', '−5 × 17,2² + 172 × 17,2 = 1 479,2.'],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-10-A3-06-CAS-NEUF',
      titre: 'Cas neuf : le coût du stock',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 6,
      concepts: ['second-degre'],
      notes: moteur.puces(
        'Ici on cherche un minimum : regarder le signe de a.',
        'Papier : cas neuf 2 du livret.',
        'Transition : « Et si chaque joueur nous coûte de l’argent ? »',
      ),
      proprietes: {
        intitule: 'Cas neuf : le coût du stock',
        consigne: `Coût annuel du stock, en euros, pour x commandes : C(x) = 0,25x² − 23x + 1 500, pour x de 10 à 80. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b1-10-a3-neuf-forme',
            'second-degre',
            true,
            'Le sommet est-il le point le plus haut ou le plus bas ?',
            'Le plus bas',
            [
              ['Le plus haut', SIGNE],
              ['Ni l’un ni l’autre', SIGNE],
            ],
          ),
          moteur.numerique(
            'b1-10-a3-neuf-commandes',
            'second-degre',
            'Pour combien de commandes se trouve-t-on au sommet ?',
            'commandes',
            46,
            moteur.TOLERANCE_NULLE,
            '46',
            [
              [92, SOMMET_DOUBLE],
              [-46, SIGNE],
            ],
          ),
          moteur.numerique(
            'b1-10-a3-neuf-cout',
            'second-degre',
            'Combien coûte alors le stock ?',
            '€',
            971,
            moteur.DEUX_DECIMALES,
            '971',
            [
              [46, ABSCISSE],
              [3087, SIGNE],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b1-10-a3-neuf-forme',
        'a = 0,25 est positif : la courbe descend, puis remonte.',
      ],
      ['b1-10-a3-neuf-commandes', '23 ÷ (2 × 0,25) = 46.'],
      ['b1-10-a3-neuf-cout', '0,25 × 46² − 23 × 46 + 1 500 = 971.'],
    ],
  ),
];

const ACTE_4: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-10-A4-01-QUESTION',
      titre: 'Vote : encaisser ou gagner ?',
      dureeMinutes: 4,
      concepts: ['fonctions-economiques'],
      notes: moteur.puces(
        '« 80 € » : ce qui rentre, moins ce qui sort.',
        '« Pas toujours » : si chaque client coûte cher, mieux vaut en avoir moins, à un prix plus haut.',
      ),
    },
    [
      moteur.vote(
        'b1-10-a4-vote-benefice',
        'fonctions-economiques',
        false,
        'Une soirée rapporte 500 € et coûte 420 €. Quel est le bénéfice ?',
        '80 €',
        [
          ['500 €', RECETTE_POUR_BENEFICE],
          ['920 €', RECETTE_POUR_BENEFICE],
        ],
      ),
      moteur.vote(
        'b1-10-a4-vote-meme-prix',
        'fonctions-economiques',
        false,
        'Le prix de la plus grande recette donne-t-il le plus grand bénéfice ?',
        'Pas toujours',
        [
          ['Toujours', RECETTE_POUR_BENEFICE],
          ['Jamais', RECETTE_POUR_BENEFICE],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-10-A4-02-GRAPHE-DEUX-SOMMETS',
      titre: 'Deux courbes, deux sommets',
      concepts: ['fonctions-economiques'],
    },
    'chart',
    {
      title: 'Deux courbes, deux sommets',
      caption: 'Au prix x, on vend 20 − x places ; chaque place coûte 4 €',
      kind: 'line',
      unit: '€',
      labels: ['4 €', '6 €', '8 €', '10 €', '12 €', '14 €', '16 €'],
      series: [
        {
          label: 'Recette',
          values: [64, 84, 96, 100, 96, 84, 64],
          tone: 'ink',
        },
        {
          label: 'Bénéfice',
          values: [0, 28, 48, 60, 64, 60, 48],
          tone: 'teal',
        },
      ],
      reading: 'Recette la plus grande à 10 €. Bénéfice le plus grand à 12 €.',
      source: SOURCE_DES_EXEMPLES,
      description:
        'Deux courbes en colline, pour des prix de 4 à 16 €. Recette : 64, 84, 96, 100, 96, 84 et 64 €. Bénéfice : 0, 28, 48, 60, 64, 60 et 48 €.',
    },
    'Question : « Que gagne-t-on en passant de 10 à 12 € ? » 4 € de recette en moins, mais 8 € de coût en moins.',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_DU_BENEFICE,
      titre: 'Cours : le bénéfice',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['fonctions-economiques', 'second-degre'],
      notes: moteur.puces(
        'Écrire le coût entre parenthèses avant de le retirer.',
        'Si le bénéfice est négatif, on parle de perte.',
      ),
    },
    'lesson',
    {
      title: 'Le bénéfice',
      blocks: [
        {
          kind: 'definition',
          title: 'Bénéfice',
          text: 'Ce qui reste de la recette quand on a payé le coût.',
          formula: 'B(x) = R(x) − C(x)',
        },
        {
          kind: 'method',
          title: 'Retirer le coût',
          text: 'Chaque terme du coût change de signe.',
          formula: '−(cx + d) = −cx − d',
        },
        {
          kind: 'property',
          title: 'Le meilleur prix',
          text: 'On cherche le sommet de B, pas celui de R.',
        },
      ],
    },
  ),
  moteur.exempleGuide(
    {
      screenId: 'B1-10-A4-04-EXEMPLE',
      titre: 'Exemple guidé : l’atelier de Rennes',
      dureeMinutes: 4,
      concepts: ['fonctions-economiques', 'second-degre'],
    },
    {
      id: 'b1-10-a4-exemple-rennes',
      enonce: `Au prix de x euros, un atelier rapporte R(x) = −2x² + 80x et coûte C(x) = −12x + 500. Quel prix donne le plus grand bénéfice ? ${DONNEES_FICTIVES}`,
      etapes: [
        {
          id: 'formule',
          intitule: 'La formule de B',
          raisonnement:
            '−2x² + 80x − (−12x + 500), donc B(x) = −2x² + 92x − 500.',
          invite: 'Que vaut R(x) − C(x) ?',
        },
        {
          id: 'prix',
          intitule: 'Le prix',
          raisonnement: '−92 ÷ (2 × (−2)) = 23 €.',
          invite: 'Où est le sommet de B ?',
        },
        {
          id: 'benefice',
          intitule: 'Le bénéfice',
          raisonnement: '−2 × 23² + 92 × 23 − 500 = 558 €.',
          invite: 'Combien vaut B à ce prix ?',
        },
      ],
    },
    'S’arrêter sur l’étape 1 : retirer −12x, c’est ajouter 12x.',
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-10-A4-05-EXERCICE',
      titre: 'Exercice 3 — Le tournoi de Nantes',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 6,
      concepts: ['fonctions-economiques', 'second-degre'],
      notes: moteur.puces(
        'Exiger les parenthèses autour du coût.',
        'Papier : exercice 3 du livret.',
      ),
      proprietes: {
        intitule: 'Exercice 3 — Le tournoi de Nantes',
        consigne: `Au prix de x euros, un tournoi rapporte R(x) = −4x² + 150x et coûte C(x) = −20x + 780. B(x) est le bénéfice, en euros. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b1-10-a4-formule',
            'fonctions-economiques',
            true,
            'Quelle formule donne B(x) ?',
            '−4x² + 170x − 780',
            [
              ['−4x² + 130x − 780', COUT_MAL_RETIRE],
              ['−4x² + 130x + 780', COUT_MAL_RETIRE],
            ],
          ),
          moteur.numerique(
            'b1-10-a4-prix',
            'second-degre',
            'À quel prix le bénéfice est-il le plus grand ?',
            '€',
            21.25,
            moteur.DEUX_DECIMALES,
            '21,25',
            [
              [18.75, RECETTE_POUR_BENEFICE],
              [42.5, SOMMET_DOUBLE],
            ],
          ),
          moteur.numerique(
            'b1-10-a4-benefice',
            'fonctions-economiques',
            'Combien vaut ce plus grand bénéfice ?',
            '€',
            1026.25,
            moteur.DEUX_DECIMALES,
            '1 026,25',
            [
              [21.25, ABSCISSE],
              [1381.25, RECETTE_POUR_BENEFICE],
            ],
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: [
        'Revenir à la mission : plus grande recette à 18,75 €, plus grand bénéfice à 21,25 €.',
      ],
    },
    [
      [
        'b1-10-a4-formule',
        '−4x² + 150x − (−20x + 780) : on ajoute 20x, on retire 780.',
      ],
      ['b1-10-a4-prix', '−170 ÷ (2 × (−4)) = 21,25.'],
      ['b1-10-a4-benefice', '−4 × 21,25² + 170 × 21,25 − 780 = 1 026,25.'],
    ],
  ),
  ...annaleEnParties(
    moteur.corrigeSurPlace(
      {
        screenId: 'B1-10-A4-06-CAS-NEUF',
        titre: 'D’après Métropole 2025 : le prix d’une partie',
        diffusion: 'seance',
        brique: 'questionnaire',
        dureeMinutes: 12,
        concepts: [...CONCEPTS_DU_COURS],
        notes: moteur.puces(
          'Conditions d’examen : seul, en silence, calculatrice permise.',
          'Question 1 : menu statistique de la calculatrice.',
          'Dans le vrai sujet, la question 3 passe par la dérivée : même prix.',
          'Papier : exercice « d’après » du livret.',
        ),
        proprietes: {
          intitule: 'D’après Métropole 2025 : le prix d’une partie',
          regime: 'focus',
          ordre: 'fixe',
          questions: [
            moteur.numerique(
              'b1-10-a4-annale-a',
              'ajustement-affine',
              '1. Déterminer à la calculatrice la droite d’ajustement y = ax + b. Saisir a, arrondi au centième.',
              null,
              -2.33,
              moteur.DEUX_DECIMALES,
              '−2,33',
              [
                [-0.43, PENTE],
                [401.5, PENTE],
              ],
            ),
            moteur.numerique(
              'b1-10-a4-annale-b',
              'ajustement-affine',
              'Même question 1. : saisir b, arrondi au centième.',
              null,
              401.5,
              moteur.DEUX_DECIMALES,
              '401,50',
              [
                [171.51, PENTE],
                [-2.33, PENTE],
              ],
            ),
            moteur.numerique(
              'b1-10-a4-annale-demande',
              'fonction-affine',
              '2. a. Combien de parties par mois au prix de 110 € ?',
              'parties',
              147,
              moteur.TOLERANCE_NULLE,
              '147',
              [
                [653, SENS],
                [-253, PENTE],
              ],
            ),
            moteur.numerique(
              'b1-10-a4-annale-ca',
              'fonctions-economiques',
              '2. b. En déduire le chiffre d’affaires mensuel correspondant.',
              '€',
              16170,
              moteur.TOLERANCE_NULLE,
              '16 170',
              [
                [147, SANS_PRIX],
                [257, SANS_PRIX],
              ],
            ),
            moteur.numerique(
              'b1-10-a4-annale-prix-max',
              'fonction-affine',
              '2. c. Quel est le prix le plus haut, en euros entiers, pour au moins 250 parties par mois ?',
              '€',
              65,
              moteur.TOLERANCE_NULLE,
              '65',
              [
                [66, ARRONDI_AU_DESSUS],
                [108, PENTE],
              ],
            ),
            moteur.vote(
              'b1-10-a4-annale-sommet',
              'second-degre',
              true,
              '3. a. Quel calcul donne le prix qui rend R(x) le plus grand ?',
              '−400 ÷ (2 × (−2,3))',
              [
                ['−400 ÷ (−2,3)', SOMMET_DOUBLE],
                ['400 ÷ (2 × (−2,3))', SIGNE],
              ],
            ),
            moteur.numerique(
              'b1-10-a4-annale-prix',
              'second-degre',
              '3. b. Donner ce prix, arrondi à l’euro.',
              '€',
              87,
              moteur.A_L_UNITE,
              '87',
              [
                [174, SOMMET_DOUBLE],
                [-87, SIGNE],
              ],
            ),
            moteur.numerique(
              'b1-10-a4-annale-recette',
              'second-degre',
              '3. c. À ce prix arrondi, calculer le chiffre d’affaires maximal.',
              '€',
              17391.3,
              moteur.DEUX_DECIMALES,
              '17 391,30',
              [
                [87, ABSCISSE],
                [199.9, SANS_PRIX],
              ],
            ),
            moteur.vote(
              'b1-10-a4-annale-formule',
              'fonctions-economiques',
              true,
              '4. a. Quelle formule donne le bénéfice mensuel B(x) ?',
              '−2,3x² + 469x − 12 000',
              [
                ['−2,3x² + 331x − 12 000', COUT_MAL_RETIRE],
                ['−2,3x² + 331x + 12 000', COUT_MAL_RETIRE],
              ],
            ),
            moteur.numerique(
              'b1-10-a4-annale-benefice',
              'fonctions-economiques',
              '4. b. Quel prix, arrondi à l’euro, donne le plus grand bénéfice ?',
              '€',
              102,
              moteur.A_L_UNITE,
              '102',
              [
                [87, RECETTE_POUR_BENEFICE],
                [204, SOMMET_DOUBLE],
              ],
            ),
          ],
        },
      },
      {
        minutes: 3,
      },
      [
        [
          'b1-10-a4-annale-a',
          'a ≈ −2,331, soit −2,33. Les prix sont en x, la demande en y.',
        ],
        ['b1-10-a4-annale-b', 'b ≈ 401,495, soit 401,50.'],
        ['b1-10-a4-annale-demande', '−2,3 × 110 + 400 = 147.'],
        ['b1-10-a4-annale-ca', '110 × 147 = 16 170.'],
        [
          'b1-10-a4-annale-prix-max',
          '−2,3x + 400 ≥ 250, donc −2,3x ≥ −150. Le sens change : x ≤ 65,2 environ, soit 65 €.',
        ],
        ['b1-10-a4-annale-sommet', '−b ÷ (2a), avec a = −2,3 et b = 400.'],
        ['b1-10-a4-annale-prix', '−400 ÷ (2 × (−2,3)) ≈ 86,96, soit 87 €.'],
        ['b1-10-a4-annale-recette', '−2,3 × 87² + 400 × 87 = 17 391,3.'],
        [
          'b1-10-a4-annale-formule',
          '−2,3x² + 400x − (−69x + 12 000) : on ajoute 69x, on retire 12 000.',
        ],
        [
          'b1-10-a4-annale-benefice',
          '−469 ÷ (2 × (−2,3)) ≈ 101,96, soit 102 €.',
        ],
      ],
    ),
    DECOUPE_DE_L_ANNALE,
  ),
];

const REMEDIATIONS: ContenuDeCours['remediations'] = {
  [PENTE]: COURS_DE_LA_DROITE,
  [SENS]: COURS_DE_LA_DROITE,
  [SENS_DE_L_INEGALITE]: COURS_DE_LA_DROITE,
  [ARRONDI_AU_DESSUS]: COURS_DE_LA_DROITE,
  [NON_FIGEE]: COURS_DE_LA_DROITE,
  [SOMMET_DOUBLE]: COURS_DU_SOMMET,
  [SIGNE]: COURS_DU_SOMMET,
  [COUT_MAL_RETIRE]: COURS_DU_BENEFICE,
  [ABSCISSE]: COURS_DU_SOMMET,
  [SANS_PRIX]: COURS_DU_SOMMET,
  [RECETTE_POUR_BENEFICE]: COURS_DU_BENEFICE,
};

export const COURS_B1_10 = moteur.coursB1(
  [ACTE_1, ACTE_2, ACTE_3, ACTE_4, ACTE_5],
  REMEDIATIONS,
  [GRAVURE_DE_L_ACCROCHE],
  {
    slug: 'b1-10-fixer-un-prix',
    titre: 'Fixer un prix',
    gabarit: 'v4',
    concepts: [...CONCEPTS_DU_COURS],
  },
);
