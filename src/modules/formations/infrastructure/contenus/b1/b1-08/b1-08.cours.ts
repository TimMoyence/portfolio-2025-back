import type { ContenuDeCours } from '../../../../domain/cours/stockage/CoursStocke';
import { annaleEnParties } from '../../exercices/annale';
import * as moteur from '../../briques';
import { GRAVURE_DU_PRETEUR as GRAVURE_DE_L_ACCROCHE } from '../../gravures';
import { DONNEES_FICTIVES } from '../b1-01/b1-01.donnees';
import { ACTE_5 } from './b1-08.acte-5';
import {
  ACTUALISATION_INVERSEE,
  ANNEE,
  CONCEPTS_DU_COURS,
  DATES_DIFFERENTES,
  DERNIER_TERME,
  FEUILLE_DU_PLAN,
  FORMULE_DES_INTERETS,
  FORMULE_DU_TOTAL,
  INTERETS_SIMPLES,
  MEME_TAUX,
  NATURE,
  NOMBRE_DE_TERMES,
  NON_FIGEE,
  RANG,
  SANS_INTERETS,
  SEUIL,
  TAUX,
  TAUX_ADDITIONNES,
  TAUX_DIVISE,
  TOUTE_LA_DUREE,
} from './b1-08.donnees';

const COURS_DES_INTERETS = 'B1-08-A2-03-COURS';
const COURS_DE_LA_VALEUR_ACTUELLE = 'B1-08-A3-03-COURS';
const COURS_DES_VERSEMENTS = 'B1-08-A4-03-COURS';
const SOURCE_DES_EXEMPLES = 'Données fictives.';

const DECOUPE_DE_L_ANNALE = {
  sujet: {
    sousTitre: `D’après BTS Comptabilité et gestion, Nouvelle-Calédonie, novembre 2018, exercice 2, partie B. Énoncé adapté, non officiel. ${DONNEES_FICTIVES}`,
    colonnes: ['Le sujet', 'Énoncé'],
    lignes: [
      [
        'Le projet',
        'Inès épargne pendant 10 mois, un versement par mois. Elle compare deux banques juste après le dixième.',
      ],
      [
        'Banque A',
        'Premier versement U₁ : 200 €. Chaque versement dépasse le précédent de 40 €. Aucun intérêt. Après les dix versements, la banque ajoute une prime de 30 €.',
      ],
      [
        'Banque B',
        'Dix versements de 380 €, à intérêts composés, au taux annuel de 3,6 %, sans prime.',
      ],
      [
        'Algorithme du total S versé à la banque A',
        [
          '1. N ← 1',
          '2. U ← 200',
          '3. S ← 200',
          '4. Tant que N < 10',
          '5. N ← N + 1',
          '6. U ← …',
          '7. S ← …',
          '8. Fin Tant que',
        ].join('\n'),
      ],
      [
        'Le formulaire',
        'Somme des termes d’une suite arithmétique : U₁ + U₂ + … + Uₙ = n × (U₁ + Uₙ) ÷ 2\nVersements constants : Vₙ = a × ((1 + t)ⁿ − 1) ÷ t',
      ],
    ],
  },
  parties: [
    { titre: 'les versements à la banque A', questions: 2, minutes: 3 },
    { titre: 'le total de la banque A', questions: 3, minutes: 4 },
    { titre: 'la banque B et le choix', questions: 3 },
  ],
  correction: [
    'S’arrêter sur la question 3 : même date, même argent versé (3 800 €). L’écart compare les totaux, pas les taux.',
  ],
};

const ACTE_1: moteur.Acte = [
  moteur.ecranV2(
    {
      screenId: 'B1-08-A1-01-ACCROCHE',
      titre: 'Placer de l’argent',
      diffusion: 'catalogue',
      dureeMinutes: 1,
      concepts: ['interets-composes', 'valeur-actuelle'],
      notes: moteur.puces(
        'Écrire au tableau l’adresse et le code de séance.',
        'Deux pauses de 15 minutes : après les actes 2 et 3.',
        'Raconter : ce changeur peint en 1514 se demande déjà ce que vaudra son argent plus tard.',
      ),
    },
    'hero',
    {
      title: 'Placer de l’argent',
      subtitle:
        'Combien plus tard ? Combien aujourd’hui ? Et en versant chaque année ?',
      bgImage: GRAVURE_DE_L_ACCROCHE.chemins[0],
      bgImageAlt:
        'Tableau de 1514 : un changeur pèse des pièces à côté de sa femme, qui tient un livre ouvert',
    },
  ),
  {
    screenId: 'B1-08-A1-02-MISSION',
    titre: 'Votre mission : faire travailler la trésorerie',
    diffusion: 'seance',
    brique: 'fp-pro',
    dureeMinutes: 6,
    concepts: ['interets-composes', 'valeur-actuelle', 'annuites'],
    notes: moteur.puces(
      '1 min de lecture, 4 min d’écriture, 1 min de mise en commun.',
      'Question 1 : noter les « 15 % » de Théo, sans trancher.',
      'Papier : trois lignes d’écriture dans le livret.',
    ),
    proprietes: {
      metier:
        'Alternant·e assistant·e de gestion — Partie Libre (boutiques-bars à jeux, 40 salariés, Nantes)',
      situation: [
        'La banque propose à Inès Marchal, la gérante, un compte à 3 % par an.',
        'La boutique a 12 000 € libres pendant 5 ans.',
        'Dans 4 ans, la terrasse coûtera 8 000 €.',
        'Inès pourrait aussi verser 1 500 € chaque 1er janvier.',
        DONNEES_FICTIVES,
      ].join('\n'),
      geste: null,
      consequence: null,
      questionsLibres: [
        {
          id: 'b1-08-a1-mission:cinq-ans',
          question:
            'Théo dit : « 3 % pendant 5 ans, ça fait 15 %. » A-t-il raison ?',
          placeholder: 'Je pense que…',
        },
        {
          id: 'b1-08-a1-mission:terrasse',
          question:
            'Pour avoir 8 000 € dans 4 ans, faut-il placer 8 000 € aujourd’hui ?',
          placeholder: 'Il faut placer…',
        },
        {
          id: 'b1-08-a1-mission:versements',
          question:
            'Si Inès verse autant chaque année, chaque versement rapporte-t-il autant ?',
          placeholder: 'Le premier versement…',
        },
      ],
    },
  },
];

const ACTE_2: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-08-A2-01-QUESTION',
      titre: 'Vote : les intérêts restent sur le compte',
      dureeMinutes: 4,
      concepts: ['interets-composes'],
      notes: moteur.puces(
        '« 121 € » : 100, puis 110, puis 121.',
        '« 1,02 » : le capital, 1, plus 0,02.',
      ),
    },
    [
      moteur.vote(
        'b1-08-a2-vote-deux-ans',
        'interets-composes',
        false,
        'On place 100 € à 10 % par an. Les intérêts restent sur le compte. Combien après 2 ans ?',
        '121 €',
        [
          ['120 €', INTERETS_SIMPLES],
          ['110 €', RANG],
        ],
      ),
      moteur.vote(
        'b1-08-a2-vote-coefficient',
        'interets-composes',
        false,
        'Un compte rapporte 2 % par an. Par combien multiplier le capital chaque année ?',
        '1,02',
        [
          ['0,02', TAUX],
          ['2', TAUX],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-08-A2-02-GRAPHE-INTERETS',
      titre: 'Laisser ses intérêts rapporter, ou non',
      concepts: ['interets-composes'],
    },
    'chart',
    {
      title: 'Laisser ses intérêts rapporter, ou non',
      caption: '1 000 € à 20 % par an, taux exagéré exprès',
      kind: 'line',
      unit: '€',
      labels: ['0', '1', '2', '3', '4'],
      series: [
        {
          label: 'Intérêts laissés',
          values: [1000, 1200, 1440, 1728, 2073.6],
          tone: 'teal',
        },
        {
          label: 'Intérêts sur 1 000 € seulement',
          values: [1000, 1200, 1400, 1600, 1800],
          tone: 'ink',
        },
      ],
      reading:
        'Les intérêts laissés rapportent à leur tour : l’écart se creuse.',
      source: SOURCE_DES_EXEMPLES,
      description:
        'Deux courbes de l’année 0 à l’année 4, parties de 1 000 €. Intérêts laissés sur le compte : 1 200, 1 440, 1 728 et 2 073,60 €. Intérêts calculés sur les seuls 1 000 € : 1 200, 1 400, 1 600 et 1 800 €.',
    },
    'Demander d’où viennent les 40 € d’écart de l’année 2 : 20 % des 200 € déjà gagnés.',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_DES_INTERETS,
      titre: 'Cours : les intérêts composés',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['interets-composes'],
      notes: moteur.puces(
        'C’est une suite géométrique : premier terme C₀, raison 1 + t.',
      ),
    },
    'lesson',
    {
      title: 'Les intérêts composés',
      blocks: [
        {
          kind: 'definition',
          title: 'Valeur acquise',
          text: 'Les intérêts s’ajoutent au capital et rapportent à leur tour.',
          formula: 'Cₙ = C₀ × (1 + t)ⁿ',
        },
        {
          kind: 'property',
          title: 'Les intérêts',
          text: 'On retire le capital placé.',
          formula: 'intérêts = Cₙ − C₀',
        },
        {
          kind: 'method',
          title: 'Une même période',
          text: 'Le taux et n comptent la même période.',
          formula: 'taux mensuel = (1 + taux annuel)^(1/12) − 1',
        },
      ],
    },
  ),
  moteur.exempleGuide(
    {
      screenId: 'B1-08-A2-04-EXEMPLE',
      titre: 'Exemple guidé : le livret de Théo',
      dureeMinutes: 4,
      concepts: ['interets-composes'],
    },
    {
      id: 'b1-08-a2-exemple-livret',
      enonce: `Théo place 2 000 € à 3 % par an, à intérêts composés. Combien gagne-t-il en 4 ans ? ${DONNEES_FICTIVES}`,
      etapes: [
        {
          id: 'coefficient',
          intitule: 'Le coefficient',
          raisonnement:
            'Taux annuel, durée en années : on multiplie par 1,03 chaque année.',
          invite: 'Par combien multiplie-t-on chaque année ?',
        },
        {
          id: 'valeur',
          intitule: 'La valeur acquise',
          raisonnement: '2 000 × 1,03⁴ ≈ 2 251,02 €',
          invite: 'Combien Théo a-t-il après 4 ans ?',
        },
        {
          id: 'interets',
          intitule: 'Les intérêts',
          raisonnement: '2 251,02 − 2 000 = 251,02 €',
          invite: 'Quelle part Théo a-t-il gagnée ?',
        },
        {
          id: 'controle',
          intitule: 'Le contrôle',
          raisonnement:
            'Sans intérêts des intérêts : 4 × 60 = 240 €. Un peu plus, c’est possible.',
          invite: 'Le résultat est-il possible ?',
        },
      ],
    },
    'Arrondir seulement à la fin.',
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-08-A2-05-EXERCICE',
      titre: 'Exercice 1 — Les 12 000 € de la boutique',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 8,
      concepts: ['interets-composes'],
      notes: moteur.puces(
        'Faire écrire la formule avant la calculatrice.',
        'Papier : exercice 1 du livret.',
      ),
      proprietes: {
        intitule: 'Exercice 1 — Les 12 000 € de la boutique',
        consigne: `Inès place 12 000 € pendant 5 ans, à 3 % par an, à intérêts composés. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-08-a2-valeur',
            'interets-composes',
            'Combien Inès a-t-elle au bout de 5 ans ? Arrondir au centime.',
            '€',
            13911.29,
            moteur.DEUX_DECIMALES,
            '13 911,29',
            [
              [13800, INTERETS_SIMPLES],
              [13506.11, RANG],
            ],
          ),
          moteur.numerique(
            'b1-08-a2-interets',
            'interets-composes',
            'Combien a-t-elle gagné en 5 ans ? Arrondir au centime.',
            '€',
            1911.29,
            moteur.DEUX_DECIMALES,
            '1 911,29',
            [
              [1800, INTERETS_SIMPLES],
              [1506.11, RANG],
            ],
          ),
          moteur.vote(
            'b1-08-a2-hausse',
            'interets-composes',
            true,
            'De quel pourcentage le capital a-t-il augmenté en 5 ans ?',
            '15,9 %',
            [
              ['15 %', TAUX_ADDITIONNES],
              ['115,9 %', TAUX],
            ],
          ),
          moteur.vote(
            'b1-08-a2-mensuel',
            'interets-composes',
            true,
            'Quel taux mensuel équivaut à 3 % par an ?',
            '0,247 %',
            [
              ['0,25 %', TAUX_DIVISE],
              ['1,002 %', TAUX],
            ],
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: ['Revenir à la question 1 de la mission : 15,9 %, pas 15 %.'],
    },
    [
      ['b1-08-a2-valeur', '12 000 × 1,03⁵ ≈ 13 911,29.'],
      ['b1-08-a2-interets', '13 911,29 − 12 000 = 1 911,29.'],
      ['b1-08-a2-hausse', '1,03⁵ ≈ 1,159 : hausse de 15,9 %.'],
      ['b1-08-a2-mensuel', '1,03^(1/12) ≈ 1,00247 : 0,247 % par mois.'],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-08-A2-06-CAS-NEUF',
      titre: 'Cas neuf : la prime et la cagnotte',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 6,
      concepts: ['interets-composes'],
      notes: moteur.puces(
        'Papier : cas neuf 1 du livret.',
        'Transition : « Et si l’on connaît la somme d’arrivée, mais pas celle de départ ? »',
      ),
      proprietes: {
        intitule: 'Cas neuf : la prime et la cagnotte',
        consigne: `Prime : une salariée place 1 600 € à 0,4 % par mois pendant 10 mois. Cagnotte : l’équipe place 1 000 € le 1er janvier 2026, à 4 % par an. Intérêts composés. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-08-a2-neuf-prime',
            'interets-composes',
            'Combien la salariée a-t-elle après 10 mois ? Arrondir au centime.',
            '€',
            1665.16,
            moteur.DEUX_DECIMALES,
            '1 665,16',
            [
              [1664, INTERETS_SIMPLES],
              [1658.53, RANG],
            ],
          ),
          moteur.vote(
            'b1-08-a2-neuf-annuel',
            'interets-composes',
            true,
            'Quel taux annuel équivaut à 0,4 % par mois ?',
            '4,91 %',
            [
              ['4,8 %', TAUX_ADDITIONNES],
              ['104,91 %', TAUX],
            ],
          ),
          moteur.numerique(
            'b1-08-a2-neuf-annee',
            'interets-composes',
            'Le 1er janvier de quelle année la cagnotte dépasse-t-elle 1 200 € pour la première fois ?',
            null,
            2031,
            moteur.TOLERANCE_NULLE,
            '2031',
            [
              [2030, SEUIL],
              [5, ANNEE],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b1-08-a2-neuf-prime',
        'Taux et durée en mois : 1 600 × 1,004¹⁰ ≈ 1 665,16.',
      ],
      ['b1-08-a2-neuf-annuel', '1,004¹² ≈ 1,0491 : hausse de 4,91 %.'],
      [
        'b1-08-a2-neuf-annee',
        '4 ans : 1 169,86 €. 5 ans : 1 216,65 €. Donc 2026 + 5 = 2031.',
      ],
    ],
  ),
];

const ACTE_3: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-08-A3-01-QUESTION',
      titre: 'Vote : remonter le temps',
      dureeMinutes: 4,
      concepts: ['valeur-actuelle'],
      notes: moteur.puces(
        '« 300 € » : 300 × 1,1 = 330.',
        '« On divise par 1,05 » : diviser défait la multiplication.',
      ),
    },
    [
      moteur.vote(
        'b1-08-a3-vote-un-an',
        'valeur-actuelle',
        false,
        'On veut 330 € dans un an, à 10 % par an. Combien placer aujourd’hui ?',
        '300 €',
        [
          ['297 €', MEME_TAUX],
          ['363 €', ACTUALISATION_INVERSEE],
        ],
      ),
      moteur.vote(
        'b1-08-a3-vote-remonter',
        'valeur-actuelle',
        false,
        'Le capital augmente de 5 % par an. Comment retrouver celui de l’an dernier ?',
        'On divise par 1,05',
        [
          ['On multiplie par 1,05', ACTUALISATION_INVERSEE],
          ['On multiplie par 0,95', MEME_TAUX],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-08-A3-02-GRAPHE-ACTUELLE',
      titre: 'Plus on attend, moins la somme vaut aujourd’hui',
      concepts: ['valeur-actuelle'],
    },
    'chart',
    {
      title: 'Plus on attend, moins la somme vaut aujourd’hui',
      caption:
        'Valeur aujourd’hui de 1 000 €, à 25 % par an, taux exagéré exprès',
      kind: 'bars',
      unit: '€',
      labels: [
        'Reçus aujourd’hui',
        'Dans 1 an',
        'Dans 2 ans',
        'Dans 3 ans',
        'Dans 4 ans',
      ],
      series: [
        {
          label: 'Valeur aujourd’hui',
          values: [1000, 800, 640, 512, 409.6],
          tone: 'teal',
        },
      ],
      reading: '1 000 € dans un an valent 800 € aujourd’hui.',
      source: SOURCE_DES_EXEMPLES,
      description:
        'Cinq barres de plus en plus basses : 1 000 € reçus aujourd’hui, dans 1, 2, 3 ou 4 ans valent aujourd’hui 1 000, 800, 640, 512 et 409,60 €.',
    },
    'Demander comment passer d’une barre à la suivante : on divise par 1,25.',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_DE_LA_VALEUR_ACTUELLE,
      titre: 'Cours : la valeur actuelle',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['valeur-actuelle'],
      notes: moteur.puces(
        'Vers plus tard, on multiplie ; vers aujourd’hui, on divise.',
        'Mot des sujets : « actualiser ».',
      ),
    },
    'lesson',
    {
      title: 'La valeur actuelle',
      blocks: [
        {
          kind: 'definition',
          title: 'Valeur actuelle',
          text: 'La somme à placer aujourd’hui pour avoir Cₙ plus tard.',
          formula: 'C₀ = Cₙ ÷ (1 + t)ⁿ',
        },
        {
          kind: 'property',
          title: 'Contrôler',
          text: 'On vérifie en la replaçant.',
          formula: 'Cₙ = C₀ × (1 + t)ⁿ',
        },
        {
          kind: 'method',
          title: 'Comparer deux sommes',
          text: 'On les ramène à la même date.',
        },
      ],
    },
  ),
  moteur.exempleGuide(
    {
      screenId: 'B1-08-A3-04-EXEMPLE',
      titre: 'Exemple guidé : la vitrine de Tours',
      dureeMinutes: 4,
      concepts: ['valeur-actuelle'],
    },
    {
      id: 'b1-08-a3-exemple-vitrine',
      enonce: `La boutique de Tours paiera une vitrine 5 000 € dans 3 ans. Son compte rapporte 4 % par an, à intérêts composés. Combien placer aujourd’hui ? ${DONNEES_FICTIVES}`,
      etapes: [
        {
          id: 'sens',
          intitule: 'Le sens du temps',
          raisonnement: 'On remonte le temps : on divise.',
          invite: 'Faut-il multiplier ou diviser ?',
        },
        {
          id: 'coefficient',
          intitule: 'Le coefficient',
          raisonnement: 'Trois années à 4 % : 1,04³ = 1,124864.',
          invite: 'Par combien divise-t-on ?',
        },
        {
          id: 'calcul',
          intitule: 'Le calcul',
          raisonnement: '5 000 ÷ 1,04³ ≈ 4 444,98 €',
          invite: 'Combien placer ?',
        },
        {
          id: 'controle',
          intitule: 'Le contrôle',
          raisonnement: '4 444,98 × 1,04³ ≈ 5 000 : c’est cohérent.',
          invite: 'Comment vérifier ?',
        },
      ],
    },
    'Replacer la réponse évite l’erreur de sens.',
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-08-A3-05-EXERCICE',
      titre: 'Exercice 2 — La terrasse et le client',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 8,
      concepts: ['valeur-actuelle'],
      notes: moteur.puces(
        'Faire tracer une ligne du temps.',
        'Papier : exercice 2 du livret.',
      ),
      proprietes: {
        intitule: 'Exercice 2 — La terrasse et le client',
        consigne: `Terrasse : 8 000 € dans 4 ans, compte à 3 % par an. Client : il doit 5 000 € aujourd’hui et propose 5 400 € dans 2 ans ; reçu aujourd’hui, cet argent rapporterait 5 % par an. Intérêts composés. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-08-a3-terrasse',
            'valeur-actuelle',
            'Combien Inès doit-elle placer aujourd’hui pour la terrasse ? Arrondir au centime.',
            '€',
            7107.9,
            moteur.DEUX_DECIMALES,
            '7 107,90',
            [
              [9004.07, ACTUALISATION_INVERSEE],
              [7082.34, MEME_TAUX],
            ],
          ),
          moteur.numerique(
            'b1-08-a3-client',
            'valeur-actuelle',
            'Combien valent aujourd’hui les 5 400 € du client ? Arrondir au centime.',
            '€',
            4897.96,
            moteur.DEUX_DECIMALES,
            '4 897,96',
            [
              [5953.5, ACTUALISATION_INVERSEE],
              [4873.5, MEME_TAUX],
            ],
          ),
          moteur.vote(
            'b1-08-a3-comparer',
            'valeur-actuelle',
            true,
            'Laquelle des deux sommes vaut le plus aujourd’hui ?',
            'Les 5 000 €',
            [
              ['Les 5 400 €', DATES_DIFFERENTES],
              ['Elles valent autant', DATES_DIFFERENTES],
            ],
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: ['Revenir à la question 2 de la mission : 7 107,90 € suffisent.'],
    },
    [
      ['b1-08-a3-terrasse', '8 000 ÷ 1,03⁴ ≈ 7 107,90.'],
      [
        'b1-08-a3-client',
        'On ramène à aujourd’hui : 5 400 ÷ 1,05² ≈ 4 897,96.',
      ],
      [
        'b1-08-a3-comparer',
        '5 000 − 4 897,96 = 102,04 : mieux vaut être payé aujourd’hui.',
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-08-A3-06-CAS-NEUF',
      titre: 'Cas neuf : préparer le tournoi',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 6,
      concepts: ['valeur-actuelle', 'tableur'],
      notes: moteur.puces(
        'Papier : cas neuf 2 du livret.',
        'Transition : « Et si l’on n’a pas la somme d’un coup, mais un peu chaque année ? »',
      ),
      proprietes: {
        intitule: 'Cas neuf : préparer le tournoi',
        consigne: `L’association des joueurs veut 3 000 € dans 18 mois. Son compte rapporte 0,3 % par mois, à intérêts composés. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-08-a3-neuf-placer',
            'valeur-actuelle',
            'Combien l’association doit-elle placer aujourd’hui ? Arrondir au centime.',
            '€',
            2842.53,
            moteur.DEUX_DECIMALES,
            '2 842,53',
            [
              [3166.2, ACTUALISATION_INVERSEE],
              [2842.07, MEME_TAUX],
            ],
          ),
          moteur.numerique(
            'b1-08-a3-neuf-interets',
            'valeur-actuelle',
            'Combien les intérêts rapportent-ils en 18 mois ? Arrondir au centime.',
            '€',
            157.47,
            moteur.DEUX_DECIMALES,
            '157,47',
            [
              [153.5, INTERETS_SIMPLES],
              [166.2, ACTUALISATION_INVERSEE],
            ],
          ),
          moteur.vote(
            'b1-08-a3-neuf-formule',
            'tableur',
            true,
            'B1 contient la somme voulue, B2 le taux mensuel, B3 le nombre de mois. Quelle formule donne la somme à placer ?',
            '=B1/(1+B2)^B3',
            [
              ['=B1*(1+B2)^B3', ACTUALISATION_INVERSEE],
              ['=B1*(1-B2)^B3', MEME_TAUX],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      ['b1-08-a3-neuf-placer', '3 000 ÷ 1,003¹⁸ ≈ 2 842,53.'],
      ['b1-08-a3-neuf-interets', '3 000 − 2 842,53 = 157,47.'],
      [
        'b1-08-a3-neuf-formule',
        'On divise par le coefficient des 18 mois : (1+B2)^B3.',
      ],
    ],
  ),
];

const ACTE_4: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-08-A4-01-QUESTION',
      titre: 'Vote : chaque versement a son âge',
      dureeMinutes: 4,
      concepts: ['annuites'],
      notes: moteur.puces(
        '« 3 ans » : 4 versements, 3 années d’écart.',
        '« 210 € » : 110 + 100.',
      ),
    },
    [
      moteur.vote(
        'b1-08-a4-vote-duree',
        'annuites',
        false,
        'On verse 100 € chaque 1er janvier, de 2026 à 2029. Le 1er janvier 2029, depuis combien de temps le premier versement est-il placé ?',
        '3 ans',
        [
          ['4 ans', NOMBRE_DE_TERMES],
          ['2 ans', NOMBRE_DE_TERMES],
        ],
      ),
      moteur.vote(
        'b1-08-a4-vote-deux',
        'annuites',
        false,
        'On verse 100 €, puis 100 € un an plus tard, à 10 % par an. Combien juste après le second versement ?',
        '210 €',
        [
          ['200 €', SANS_INTERETS],
          ['220 €', TOUTE_LA_DUREE],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-08-A4-02-GRAPHE-VERSEMENTS',
      titre: 'Quatre versements égaux, quatre valeurs',
      concepts: ['annuites'],
    },
    'chart',
    {
      title: 'Quatre versements égaux, quatre valeurs',
      caption: 'Versements de 1 000 € à 10 % par an, juste après le quatrième',
      kind: 'bars',
      unit: '€',
      labels: ['1er', '2e', '3e', '4e'],
      series: [
        { label: 'Versé', values: [1000, 1000, 1000, 1000], tone: 'ink' },
        {
          label: 'Valeur après le quatrième',
          values: [1331, 1210, 1100, 1000],
          tone: 'teal',
        },
      ],
      reading: 'Le premier a travaillé trois ans, le dernier vient d’arriver.',
      source: SOURCE_DES_EXEMPLES,
      description:
        'Deux barres pour chacun des quatre versements. Versé : 1 000 € chaque fois. Valeur juste après le quatrième versement : 1 331, 1 210, 1 100 et 1 000 €.',
    },
    'Demander le total : 4 641 € pour 4 000 € versés.',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_DES_VERSEMENTS,
      titre: 'Cours : verser régulièrement',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['annuites', 'somme-de-termes'],
      notes: moteur.puces(
        'C’est la somme d’une suite géométrique.',
        'Mot des sujets : « annuités ».',
      ),
    },
    'lesson',
    {
      title: 'Verser régulièrement',
      blocks: [
        {
          kind: 'definition',
          title: 'La situation',
          text: 'On verse a, n fois. Le dernier versement ne rapporte rien.',
        },
        {
          kind: 'method',
          title: 'Le total',
          text: 'Juste après le dernier versement :',
          formula: 'Vₙ = a × ((1 + t)ⁿ − 1) ÷ t',
        },
        {
          kind: 'property',
          title: 'D’un versement au suivant',
          text: 'Le total grossit, puis on verse.',
          formula: 'Vₙ₊₁ = Vₙ × (1 + t) + a',
        },
      ],
    },
  ),
  moteur.exempleGuide(
    {
      screenId: 'B1-08-A4-04-EXEMPLE',
      titre: 'Exemple guidé : le minibus du Mans',
      dureeMinutes: 4,
      concepts: ['annuites'],
    },
    {
      id: 'b1-08-a4-exemple-minibus',
      enonce: `La boutique du Mans verse 600 € chaque 1er janvier, trois fois, à 5 % par an, à intérêts composés. Combien juste après le troisième versement ? ${DONNEES_FICTIVES}`,
      etapes: [
        {
          id: 'durees',
          intitule: 'Les durées',
          raisonnement: 'Placés 2 ans, 1 an, puis 0 an.',
          invite: 'Combien de temps chaque versement est-il placé ?',
        },
        {
          id: 'valeurs',
          intitule: 'Les valeurs',
          raisonnement: '600 × 1,05² = 661,50 ; 600 × 1,05 = 630 ; 600.',
          invite: 'Que vaut chaque versement ?',
        },
        {
          id: 'somme',
          intitule: 'Le total',
          raisonnement: '661,50 + 630 + 600 = 1 891,50 €',
          invite: 'Quel est le total ?',
        },
        {
          id: 'formule',
          intitule: 'La formule',
          raisonnement: '600 × (1,05³ − 1) ÷ 0,05 = 1 891,50 €',
          invite: 'La formule donne-t-elle le même total ?',
        },
      ],
    },
    'Montrer les parenthèses à la calculatrice.',
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-08-A4-05-EXERCICE',
      titre: FEUILLE_DU_PLAN.plan.intitule,
      diffusion: 'seance',
      brique: 'fp-sheet',
      dureeMinutes: 9,
      concepts: ['tableur', 'annuites'],
      notes: moteur.puces(
        'Faire dire B3 : « le total grossit, puis on verse ».',
        'Erreurs à chercher : cellule non figée, intérêts oubliés.',
        'Papier : formules écrites dans la grille.',
      ),
      proprietes: {
        modalite: 'solo',
        plan: FEUILLE_DU_PLAN.plan,
        questions: [
          moteur.questionDeFeuille(
            FEUILLE_DU_PLAN.plan,
            FEUILLE_DU_PLAN.attendus,
            'annuites',
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: [
        'Revenir à la question 3 de la mission : 9 702,61 € pour 9 000 € versés.',
      ],
    },
    [
      ['B2', '=H1 : le premier total est le versement.'],
      [
        'B3 à B7',
        `${FORMULE_DU_TOTAL} : le total grossit, puis on verse. Les $ figent le taux et le versement.`,
      ],
      ['C3 à C7', `${FORMULE_DES_INTERETS} : le total, moins l’argent versé.`],
    ],
  ),
  ...annaleEnParties(
    moteur.corrigeSurPlace(
      {
        screenId: 'B1-08-A4-06-CAS-NEUF',
        titre: 'D’après Nouvelle-Calédonie 2018 : deux façons d’épargner',
        diffusion: 'seance',
        brique: 'questionnaire',
        dureeMinutes: 11,
        concepts: ['annuites', 'somme-de-termes', 'interets-composes'],
        notes: moteur.puces(
          'Conditions d’examen : seul, en silence, calculatrice permise.',
          'Même démarche que le sujet de 2018, pour une épargne.',
          'Papier : dernier exercice du livret.',
        ),
        proprietes: {
          intitule: 'D’après Nouvelle-Calédonie 2018 : deux façons d’épargner',
          regime: 'focus',
          ordre: 'fixe',
          questions: [
            moteur.vote(
              'b1-08-a4-annale-terme',
              'somme-de-termes',
              true,
              '1. a. On veut montrer que Uₙ = 160 + 40n, pour n de 1 à 10. De quelle écriture partir ?',
              'Uₙ = 200 + (n − 1) × 40',
              [
                ['Uₙ = 200 + n × 40', RANG],
                ['Uₙ = 200 × 40ⁿ⁻¹', NATURE],
              ],
            ),
            moteur.numerique(
              'b1-08-a4-annale-dernier',
              'somme-de-termes',
              '1. b. Quel est le montant du dernier versement à la banque A ?',
              '€',
              560,
              moteur.DEUX_DECIMALES,
              '560',
              [
                [600, RANG],
                [520, RANG],
              ],
            ),
            moteur.vote(
              'b1-08-a4-annale-ligne-u',
              'somme-de-termes',
              true,
              '1. c. Compléter l’algorithme : choisir la ligne 6.',
              'U ← U + 40',
              [
                ['U ← U × 40', NATURE],
                ['U ← U + S', DERNIER_TERME],
              ],
            ),
            moteur.vote(
              'b1-08-a4-annale-ligne-s',
              'somme-de-termes',
              true,
              'Même question 1. c. : choisir la ligne 7.',
              'S ← S + U',
              [
                ['S ← U', DERNIER_TERME],
                ['S ← S + 40', DERNIER_TERME],
              ],
            ),
            moteur.numerique(
              'b1-08-a4-annale-total-a',
              'somme-de-termes',
              '1. d. Combien Inès a-t-elle à la banque A après le dixième versement, prime comprise ?',
              '€',
              3830,
              moteur.DEUX_DECIMALES,
              '3 830',
              [
                [590, DERNIER_TERME],
                [3270, NOMBRE_DE_TERMES],
              ],
            ),
            moteur.vote(
              'b1-08-a4-annale-mensuel',
              'interets-composes',
              true,
              '2. a. Le taux mensuel équivalent à 3,6 % par an est d’environ 0,295 %. Quel calcul le montre ?',
              '1,036^(1/12) − 1',
              [
                ['0,036 ÷ 12', TAUX_DIVISE],
                ['0,036^(1/12)', TAUX],
              ],
            ),
            moteur.numerique(
              'b1-08-a4-annale-total-b',
              'annuites',
              '2. b. Avec le taux mensuel de 0,295 %, combien Inès a-t-elle à la banque B juste après le dixième versement ? Arrondir au centime.',
              '€',
              3850.84,
              moteur.DEUX_DECIMALES,
              '3 850,84',
              [
                [3800, SANS_INTERETS],
                [3902.09, TOUTE_LA_DUREE],
              ],
            ),
            moteur.vote(
              'b1-08-a4-annale-choix',
              'annuites',
              true,
              '3. Quelle proposition laisse le plus d’argent à Inès ?',
              'La banque B',
              [
                ['La banque A', SANS_INTERETS],
                ['Les deux laissent autant', SANS_INTERETS],
              ],
            ),
          ],
        },
      },
      {
        minutes: 3,
      },
      [
        ['b1-08-a4-annale-terme', '200 + (n − 1) × 40 = 160 + 40n.'],
        ['b1-08-a4-annale-dernier', 'U₁₀ : 160 + 40 × 10 = 560.'],
        [
          'b1-08-a4-annale-ligne-u',
          'Chaque versement augmente de 40 € : U + 40.',
        ],
        [
          'b1-08-a4-annale-ligne-s',
          'Le total, plus le versement du mois : S + U.',
        ],
        [
          'b1-08-a4-annale-total-a',
          '10 × (200 + 560) ÷ 2 = 3 800, plus 30 de prime : 3 830.',
        ],
        ['b1-08-a4-annale-mensuel', '1,036^(1/12) ≈ 1,00295, soit 0,295 %.'],
        [
          'b1-08-a4-annale-total-b',
          '380 × (1,00295¹⁰ − 1) ÷ 0,00295 ≈ 3 850,84 €.',
        ],
        [
          'b1-08-a4-annale-choix',
          '3 850,84 − 3 830 = 20,84 € de plus à la banque B.',
        ],
      ],
    ),
    DECOUPE_DE_L_ANNALE,
  ),
];

const REMEDIATIONS: ContenuDeCours['remediations'] = {
  [INTERETS_SIMPLES]: COURS_DES_INTERETS,
  [TAUX]: COURS_DES_INTERETS,
  [TAUX_ADDITIONNES]: COURS_DES_INTERETS,
  [TAUX_DIVISE]: COURS_DES_INTERETS,
  [RANG]: COURS_DES_INTERETS,
  [SEUIL]: COURS_DES_INTERETS,
  [ANNEE]: COURS_DES_INTERETS,
  [ACTUALISATION_INVERSEE]: COURS_DE_LA_VALEUR_ACTUELLE,
  [MEME_TAUX]: COURS_DE_LA_VALEUR_ACTUELLE,
  [DATES_DIFFERENTES]: COURS_DE_LA_VALEUR_ACTUELLE,
  [SANS_INTERETS]: COURS_DES_VERSEMENTS,
  [TOUTE_LA_DUREE]: COURS_DES_VERSEMENTS,
  [NOMBRE_DE_TERMES]: COURS_DES_VERSEMENTS,
  [DERNIER_TERME]: COURS_DES_VERSEMENTS,
  [NATURE]: COURS_DES_VERSEMENTS,
  [NON_FIGEE]: COURS_DES_VERSEMENTS,
};

export const COURS_B1_08 = moteur.coursB1(
  [ACTE_1, ACTE_2, ACTE_3, ACTE_4, ACTE_5],
  REMEDIATIONS,
  [GRAVURE_DE_L_ACCROCHE],
  {
    slug: 'b1-08-placer-de-l-argent',
    titre: 'Placer de l’argent',
    gabarit: 'v4',
    concepts: [...CONCEPTS_DU_COURS],
  },
);
