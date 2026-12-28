import type { ContenuDeCours } from '../../../../domain/cours/stockage/CoursStocke';
import { annaleEnParties } from '../../exercices/annale';
import * as moteur from '../../briques';
import { GRAVURE_DE_NAPIER as GRAVURE_DE_L_ACCROCHE } from '../../gravures';
import { DONNEES_FICTIVES } from '../b1-01/b1-01.donnees';
import { ACTE_5 } from './b1-11.acte-5';
import {
  ABSCISSE,
  AJOUTER_OU_MULTIPLIER,
  ANNEE_POUR_RANG,
  COEFFICIENT_POUR_TAUX,
  COLLINE,
  CONCEPTS_DU_COURS,
  CONSTANTE,
  CORRELATION_AU_SIGNE,
  DERIVEE_SANS_K,
  DIVISION,
  EXPOSANT,
  K_POUR_TAUX,
  LA_TOUCHE_LN,
  PENTE_POUR_CORRELATION,
  PRODUIT,
  RESTER_EN_Z,
  SERIES_INVERSEES,
  SEUIL,
  SIGNE_DE_F,
  SIGNE_DE_K,
  TESTER_LES_ENTIERS,
  TOUCHE_LOG,
  VALEUR_ET_PENTE,
} from './b1-11.donnees';

const COURS_DE_LA_DERIVEE = 'B1-11-A2-03-COURS';
const COURS_DE_L_EXPONENTIELLE = 'B1-11-A3-03-COURS';
const COURS_DU_LOGARITHME = 'B1-11-A4-03-COURS';
const SOURCE_DES_EXEMPLES = 'Données fictives.';

const DECOUPE_DE_L_ANNALE = {
  sujet: {
    sousTitre:
      'BTS Comptabilité et gestion, Polynésie, 15 mai 2023, exercice 2, partie B : énoncé officiel. Dans les questions, les phrases entre guillemets sont celles du sujet ; le reste est ajouté par le cours. Les deux tableaux du sujet sont réunis en un seul. Le nombre de naissances dans le parc animalier depuis 2017 est donné dans le tableau ci-dessous :',
    colonnes: ['Année', '2017', '2018', '2019', '2020', '2021'],
    lignes: [
      ['Rang de l’année, xᵢ', '0', '1', '2', '3', '4'],
      ['Nombre de naissances, yᵢ', '530', '645', '905', '1 100', '1 695'],
      ['zᵢ = ln yᵢ', '6,273', '…', '6,808', '7,003', '…'],
    ],
    note: 'Le coefficient de corrélation linéaire de cette série statistique (xᵢ ; yᵢ), arrondi à 0,001 près, est de 0,958. On effectue le changement de variable zᵢ = ln y.',
  },
  parties: [
    { titre: 'le changement de variable', questions: 4, minutes: 7 },
    { titre: 'la droite et la prévision', questions: 4 },
  ],
  correction: [
    'Revenir à l’écran « le changement de variable », question 2. b. : 0,991 est plus proche de 1 que 0,958.',
    'Demander si la prévision est sûre : 2023 est deux ans après la dernière donnée.',
  ],
};

const ACTE_1: moteur.Acte = [
  moteur.ecranV2(
    {
      screenId: 'B1-11-A1-01-ACCROCHE',
      titre: 'Suivre une croissance',
      diffusion: 'catalogue',
      dureeMinutes: 1,
      concepts: ['fonction-exponentielle', 'logarithme-neperien'],
      notes: moteur.puces(
        'Écrire au tableau l’adresse et le code de séance.',
        'Deux pauses de 15 minutes : après les actes 2 et 3.',
        'Raconter : en 1614, John Napier publie les premières tables de logarithmes. Elles épargnent des jours de calcul aux astronomes.',
      ),
    },
    'hero',
    {
      title: 'Suivre une croissance',
      subtitle: 'Combien dans dix mois ? Et quand passera-t-on la barre ?',
      bgImage: GRAVURE_DE_L_ACCROCHE.chemins[0],
      bgImageAlt:
        'Page de titre du livre de John Napier sur les logarithmes, 1614',
    },
  ),
  {
    screenId: 'B1-11-A1-02-MISSION',
    titre: 'Votre mission : le jeu en ligne décolle',
    diffusion: 'seance',
    brique: 'fp-pro',
    dureeMinutes: 6,
    concepts: ['fonction-exponentielle', 'variations-d-une-fonction'],
    notes: moteur.puces(
      '1 min de lecture, 4 min d’écriture, 1 min de mise en commun.',
      'Question 1 : ne pas trancher.',
      'Papier : trois lignes d’écriture dans le livret.',
    ),
    proprietes: {
      metier:
        'Alternant·e assistant·e de gestion — Partie Libre (boutiques-bars à jeux, 40 salariés, Nantes)',
      situation: [
        'Inès Marchal, la gérante, suit les inscrits de son nouveau jeu en ligne.',
        '400 inscrits au lancement. Le modèle : N(x) = 400e^(0,08x), où x est le nombre de mois.',
        'Théo : « 8 % de plus par mois, donc 80 % en dix mois : 720 inscrits. »',
        DONNEES_FICTIVES,
      ].join('\n'),
      geste: null,
      consequence: null,
      questionsLibres: [
        {
          id: 'b1-11-a1-mission:theo',
          question: 'Théo a-t-il raison ? Qu’est-ce qui vous gêne ?',
          placeholder: 'Théo a…, car…',
        },
        {
          id: 'b1-11-a1-mission:seuil',
          question: 'Quand y aura-t-il 1 000 inscrits ? Comment chercher ?',
          placeholder: 'On pourrait…',
        },
        {
          id: 'b1-11-a1-mission:sens',
          question:
            'Sans la courbe, comment savoir si une quantité monte ou descend ?',
          placeholder: 'On regarde…',
        },
      ],
    },
  },
];

const ACTE_2: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-11-A2-01-QUESTION',
      titre: 'Vote : la pente d’une courbe',
      dureeMinutes: 4,
      concepts: ['fonction-derivee'],
      notes: moteur.puces(
        '« Elle monte de 5 » : le nombre devant x, le même partout.',
        '« Elle est nulle » : une règle posée sur le sommet est à plat.',
      ),
    },
    [
      moteur.vote(
        'b1-11-a2-vote-droite',
        'fonction-derivee',
        false,
        'f(x) = 5x + 20. Quand x augmente de 1, que fait f(x) ?',
        'Elle monte de 5',
        [
          ['Elle monte de 20', VALEUR_ET_PENTE],
          ['Elle monte de 25', CONSTANTE],
        ],
      ),
      moteur.vote(
        'b1-11-a2-vote-sommet',
        'variations-d-une-fonction',
        false,
        'Une courbe monte, puis descend. Quelle est sa pente tout en haut ?',
        'Elle est nulle',
        [
          ['Elle est la plus grande', VALEUR_ET_PENTE],
          ['Elle est négative', SIGNE_DE_F],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-11-A2-02-COURBE-PENTE',
      titre: 'La pente change le long de la courbe',
      concepts: ['fonction-derivee', 'variations-d-une-fonction'],
    },
    'courbe',
    {
      title: 'La pente change le long de la courbe',
      figure: COLLINE,
      steps: [
        {
          title: 'La courbe monte',
          text: 'En x = 1, la règle monte de 6 quand x avance de 1 : pente positive.',
          tangent: { x: 1, y: 7, slope: 6, label: 'pente 6' },
        },
        {
          title: 'Tout en haut',
          text: 'En x = 4, la règle est à plat : pente 0.',
          tangent: { x: 4, y: 16, slope: 0, label: 'pente 0' },
        },
        {
          title: 'La courbe descend',
          text: 'En x = 7, la règle descend de 6 : pente −6.',
          tangent: { x: 7, y: 7, slope: -6, label: 'pente −6' },
        },
      ],
    },
    'Question : « En x = 1 et en x = 7, qu’est-ce qui change ? » Même hauteur, 7. La pente change de signe.',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_DE_LA_DERIVEE,
      titre: 'Cours : la dérivée',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['fonction-derivee', 'variations-d-une-fonction'],
      notes: moteur.puces(
        '2ax + b = 0 donne x = −b ÷ (2a) : la formule du cours précédent.',
        'Pourquoi c disparaît : il soulève la courbe sans changer sa pente.',
      ),
    },
    'lesson',
    {
      title: 'La dérivée',
      blocks: [
        {
          kind: 'definition',
          title: 'La pente, par le calcul',
          text: 'f′(x) est la pente de la courbe en x.',
          formula: '(ax² + bx + c)′ = 2ax + b',
        },
        {
          kind: 'property',
          title: 'Monter ou descendre',
          text: 'f′ positive : f monte. f′ négative : f descend.',
        },
        {
          kind: 'method',
          title: 'Trouver un sommet',
          text: 'On résout f′(x) = 0, et f′ change de signe.',
        },
      ],
    },
  ),
  moteur.exempleGuide(
    {
      screenId: 'B1-11-A2-04-EXEMPLE',
      titre: 'Exemple guidé : le salon de Tours',
      dureeMinutes: 4,
      concepts: ['fonction-derivee', 'variations-d-une-fonction'],
    },
    {
      id: 'b1-11-a2-exemple-tours',
      enonce: `Visiteurs présents au salon : V(x) = −3x² + 30x + 40, x en heures depuis l’ouverture, de 0 à 8. Quand y a-t-il le plus de monde ? Combien ? ${DONNEES_FICTIVES}`,
      etapes: [
        {
          id: 'derivee',
          intitule: 'Dériver',
          raisonnement:
            '−3x² donne −6x, 30x donne 30, 40 disparaît : V′(x) = −6x + 30.',
          invite: 'Que devient chaque terme ?',
        },
        {
          id: 'zero',
          intitule: 'Trouver où la pente est nulle',
          raisonnement: '−6x + 30 = 0, donc x = 30 ÷ 6 = 5.',
          invite: 'Pour quel x a-t-on V′(x) = 0 ?',
        },
        {
          id: 'signe',
          intitule: 'Regarder le signe',
          raisonnement:
            'V′(4) = 6 : V monte. V′(6) = −6 : V descend. C’est un maximum.',
          invite: 'Que fait V avant et après ?',
        },
        {
          id: 'valeur',
          intitule: 'Calculer la valeur',
          raisonnement: '−3 × 5² + 30 × 5 + 40 = 115 visiteurs.',
          invite: 'Que vaut V à ce moment ?',
        },
      ],
    },
    'S’arrêter sur l’étape 4 : on remplace x dans V, pas dans V′.',
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-11-A2-05-EXERCICE',
      titre: 'Exercice 1 — Les joueurs de l’après-midi',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 8,
      concepts: ['fonction-derivee', 'variations-d-une-fonction'],
      notes: moteur.puces(
        'Faire écrire la dérivée terme par terme.',
        'Papier : exercice 1 du livret.',
      ),
      proprietes: {
        intitule: 'Exercice 1 — Les joueurs de l’après-midi',
        consigne: `Joueurs connectés : J(x) = −4x² + 52x + 70, x en heures depuis midi, de 0 à 10. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b1-11-a2-derivee',
            'fonction-derivee',
            true,
            'Quelle est la dérivée de J ?',
            '−8x + 52',
            [
              ['−4x + 52', EXPOSANT],
              ['−8x + 122', CONSTANTE],
            ],
          ),
          moteur.numerique(
            'b1-11-a2-heure',
            'variations-d-une-fonction',
            'Au bout de combien d’heures y a-t-il le plus de joueurs ?',
            'heures',
            6.5,
            moteur.TOLERANCE_NULLE,
            '6,5',
            [
              [13, EXPOSANT],
              [239, ABSCISSE],
            ],
          ),
          moteur.numerique(
            'b1-11-a2-joueurs',
            'variations-d-une-fonction',
            'Combien de joueurs sont alors connectés ?',
            'joueurs',
            239,
            moteur.TOLERANCE_NULLE,
            '239',
            [
              [6.5, ABSCISSE],
              [0, VALEUR_ET_PENTE],
            ],
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: [
        'Revenir à la question 3 de la mission : le signe de la dérivée répond.',
      ],
    },
    [
      ['b1-11-a2-derivee', '−4x² donne −8x, 52x donne 52, et 70 disparaît.'],
      ['b1-11-a2-heure', '−8x + 52 = 0, donc x = 52 ÷ 8 = 6,5.'],
      ['b1-11-a2-joueurs', '−4 × 6,5² + 52 × 6,5 + 70 = 239.'],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-11-A2-06-CAS-NEUF',
      titre: 'Cas neuf : le coût d’une carte',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 6,
      concepts: ['fonction-derivee', 'variations-d-une-fonction'],
      notes: moteur.puces(
        'Ici on cherche un minimum.',
        'Papier : cas neuf 1 du livret.',
        'Transition : « Quelle fonction monte de plus en plus vite ? »',
      ),
      proprietes: {
        intitule: 'Cas neuf : le coût d’une carte',
        consigne: `Coût d’une carte, en centimes, pour x centaines de cartes : C(x) = 0,2x² − 9,6x + 180, pour x de 5 à 30. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-11-a2-neuf-pente',
            'fonction-derivee',
            'Calculer C′(10).',
            null,
            -5.6,
            moteur.UNE_DECIMALE,
            '−5,6',
            [
              [104, VALEUR_ET_PENTE],
              [-7.6, EXPOSANT],
            ],
          ),
          moteur.vote(
            'b1-11-a2-neuf-sens',
            'variations-d-une-fonction',
            true,
            'Que fait le coût d’une carte autour de x = 10 ?',
            'Il baisse',
            [
              ['Il augmente', SIGNE_DE_F],
              ['Il est au plus bas', SIGNE_DE_F],
            ],
          ),
          moteur.numerique(
            'b1-11-a2-neuf-minimum',
            'variations-d-une-fonction',
            'Combien de centaines de cartes donnent le coût le plus bas ?',
            'centaines',
            24,
            moteur.TOLERANCE_NULLE,
            '24',
            [
              [48, EXPOSANT],
              [64.8, ABSCISSE],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b1-11-a2-neuf-pente',
        'C′(x) = 0,4x − 9,6. Puis 0,4 × 10 − 9,6 = −5,6.',
      ],
      ['b1-11-a2-neuf-sens', 'C′(10) est négative : le coût descend.'],
      ['b1-11-a2-neuf-minimum', '0,4x − 9,6 = 0, donc x = 9,6 ÷ 0,4 = 24.'],
    ],
  ),
];

const ACTE_3: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-11-A3-01-QUESTION',
      titre: 'Vote : doubler, encore et encore',
      dureeMinutes: 4,
      concepts: ['fonction-exponentielle'],
      notes: moteur.puces(
        '« 800 abonnés » : 100, puis 200, puis 400, puis 800.',
        '« Elle baisse sans devenir négative » : faire calculer f(10) et f(50).',
      ),
    },
    [
      moteur.vote(
        'b1-11-a3-vote-double',
        'fonction-exponentielle',
        false,
        '100 abonnés, et leur nombre double chaque mois. Combien après 3 mois ?',
        '800 abonnés',
        [
          ['600 abonnés', AJOUTER_OU_MULTIPLIER],
          ['400 abonnés', AJOUTER_OU_MULTIPLIER],
        ],
      ),
      moteur.vote(
        'b1-11-a3-vote-baisse',
        'fonction-exponentielle',
        false,
        'f(x) = 100e^(−0,2x). Essayer x = 1, puis x = 2. Que fait f(x) ?',
        'Elle baisse sans devenir négative',
        [
          [
            'Elle augmente',
            SIGNE_DE_K,
            'Comparez f(1) et f(2) : la valeur monte-t-elle ou descend-elle ?',
          ],
          ['Elle devient vite négative', AJOUTER_OU_MULTIPLIER],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-11-A3-02-GRAPHE-EXPONENTIELLE',
      titre: 'De plus en plus vite',
      concepts: ['fonction-exponentielle'],
    },
    'chart',
    {
      title: 'De plus en plus vite',
      caption: 'f(x) = 10e^(0,5x), de x = 0 à x = 5',
      kind: 'line',
      labels: ['x = 0', 'x = 1', 'x = 2', 'x = 3', 'x = 4', 'x = 5'],
      series: [
        {
          label: 'f(x)',
          values: [10, 16.49, 27.18, 44.82, 73.89, 121.82],
          tone: 'teal',
        },
      ],
      reading:
        'On part de 10, puis on multiplie par environ 1,65 à chaque pas.',
      source: SOURCE_DES_EXEMPLES,
      description:
        'Six points qui montent de plus en plus vite, de x = 0 à x = 5 : 10 ; 16,49 ; 27,18 ; 44,82 ; 73,89 et 121,82.',
    },
    'Question : « D’où vient 1,65 ? » e^0,5 ≈ 1,65.',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_DE_L_EXPONENTIELLE,
      titre: 'Cours : la fonction exponentielle',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['fonction-exponentielle', 'fonction-derivee'],
      notes: moteur.puces(
        'Faire trouver la touche eˣ, puis vérifier que e¹ ≈ 2,718.',
      ),
    },
    'lesson',
    {
      title: 'La fonction exponentielle',
      blocks: [
        {
          kind: 'definition',
          title: 'Deux nombres, a et k',
          text: 'a : la valeur pour x = 0. Quand x augmente de 1, on multiplie par e^k : le taux d’évolution est e^k − 1.',
          formula: 'f(x) = ae^(kx)',
        },
        {
          kind: 'method',
          title: 'Calculer',
          text: 'k × x, puis l’exponentielle, puis × a.',
        },
        {
          kind: 'property',
          title: 'Son sens',
          text: 'Avec a > 0. k positif : f monte. k négatif : f descend, sans atteindre 0.',
          formula: '(ae^(kx))′ = ake^(kx)',
        },
      ],
    },
  ),
  moteur.exempleGuide(
    {
      screenId: 'B1-11-A3-04-EXEMPLE',
      titre: 'Exemple guidé : la lettre du Mans',
      dureeMinutes: 4,
      concepts: ['fonction-exponentielle', 'fonction-derivee'],
    },
    {
      id: 'b1-11-a3-exemple-mans',
      enonce: `Abonnés à la lettre : A(x) = 500e^(0,06x), x en mois. Combien après 10 mois ? Quel est le taux mensuel ? ${DONNEES_FICTIVES}`,
      etapes: [
        {
          id: 'exposant',
          intitule: 'L’exposant d’abord',
          raisonnement: '0,06 × 10 = 0,6.',
          invite: 'Que vaut k × x ?',
        },
        {
          id: 'valeur',
          intitule: 'L’exponentielle, puis a',
          raisonnement:
            'e^0,6 ≈ 1,8221, puis 500 × 1,8221 = 911,05 : environ 911 abonnés.',
          invite: 'Quelle touche utiliser ?',
        },
        {
          id: 'taux',
          intitule: 'Le taux d’évolution',
          raisonnement: 'e^0,06 ≈ 1,0618, donc + 6,18 % par mois.',
          invite: 'Par combien multiplie-t-on chaque mois ?',
        },
        {
          id: 'derivee',
          intitule: 'La dérivée',
          raisonnement:
            '500 × 0,06 = 30, donc A′(x) = 30e^(0,06x), positive : A monte.',
          invite: 'Que devient 0,06 quand on dérive ?',
        },
      ],
    },
    'S’arrêter sur l’étape 3 : le taux est 6,18 %, et non 6 %.',
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-11-A3-05-EXERCICE',
      titre: 'Exercice 2 — Les inscrits du jeu en ligne',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 9,
      concepts: ['fonction-exponentielle', 'fonction-derivee'],
      notes: moteur.puces(
        'Faire taper l’exposant entre parenthèses sur la calculatrice.',
        'Papier : exercice 2 du livret.',
      ),
      proprietes: {
        intitule: 'Exercice 2 — Les inscrits du jeu en ligne',
        consigne: `Inscrits : N(x) = 400e^(0,08x), x en mois depuis le lancement. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-11-a3-dix-mois',
            'fonction-exponentielle',
            'Combien d’inscrits après 10 mois ? Arrondir à l’unité.',
            'inscrits',
            890,
            moteur.A_L_UNITE,
            '890',
            [
              [870, PRODUIT],
              [720, K_POUR_TAUX],
            ],
          ),
          moteur.numerique(
            'b1-11-a3-taux',
            'fonction-exponentielle',
            'De quel pourcentage augmentent-ils chaque mois ? Arrondir au centième.',
            '%',
            8.33,
            moteur.DEUX_DECIMALES,
            '8,33',
            [
              [8, K_POUR_TAUX],
              [108.33, COEFFICIENT_POUR_TAUX],
            ],
          ),
          moteur.vote(
            'b1-11-a3-derivee',
            'fonction-derivee',
            true,
            'Quelle est la dérivée de N ?',
            '32e^(0,08x)',
            [
              ['400e^(0,08x)', DERIVEE_SANS_K],
              ['5 000e^(0,08x)', DERIVEE_SANS_K],
            ],
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: [
        'Revenir à la mission : Théo additionne les pourcentages. Chaque hausse porte sur un nombre plus grand.',
      ],
    },
    [
      [
        'b1-11-a3-dix-mois',
        '0,08 × 10 = 0,8, puis e^0,8 ≈ 2,2255 et 400 × 2,2255 = 890,2.',
      ],
      ['b1-11-a3-taux', 'e^0,08 ≈ 1,0833, soit + 8,33 % par mois.'],
      ['b1-11-a3-derivee', '400 × 0,08 = 32. L’exponentielle ne change pas.'],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-11-A3-06-CAS-NEUF',
      titre: 'Cas neuf : la machine perd de la valeur',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 6,
      concepts: ['fonction-exponentielle', 'fonction-derivee'],
      notes: moteur.puces(
        'Ici k est négatif : la quantité baisse.',
        'Papier : cas neuf 2 du livret.',
        'Transition : « Et quand y aura-t-il 1 000 inscrits ? »',
      ),
      proprietes: {
        intitule: 'Cas neuf : la machine perd de la valeur',
        consigne: `Une machine vaut V(x) = 12 000e^(−0,25x) euros, x années après l’achat. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-11-a3-neuf-valeur',
            'fonction-exponentielle',
            'Combien vaut-elle après 3 ans ? Arrondir à l’euro.',
            '€',
            5668,
            moteur.A_L_UNITE,
            '5 668',
            [
              [25404, SIGNE_DE_K],
              [-24465, PRODUIT],
            ],
          ),
          moteur.numerique(
            'b1-11-a3-neuf-perte',
            'fonction-exponentielle',
            'Quel pourcentage de sa valeur perd-elle chaque année ? Nombre positif, arrondi au centième.',
            '%',
            22.12,
            moteur.DEUX_DECIMALES,
            '22,12',
            [
              [25, K_POUR_TAUX],
              [77.88, COEFFICIENT_POUR_TAUX],
            ],
          ),
          moteur.vote(
            'b1-11-a3-neuf-derivee',
            'fonction-derivee',
            true,
            'Quelle est la dérivée de V ?',
            '−3 000e^(−0,25x)',
            [
              ['12 000e^(−0,25x)', DERIVEE_SANS_K],
              ['3 000e^(−0,25x)', SIGNE_DE_K],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b1-11-a3-neuf-valeur',
        '−0,25 × 3 = −0,75, puis e^(−0,75) ≈ 0,47237 et 12 000 × 0,47237 = 5 668,44.',
      ],
      ['b1-11-a3-neuf-perte', 'e^(−0,25) ≈ 0,7788, puis 100 − 77,88 = 22,12.'],
      ['b1-11-a3-neuf-derivee', '12 000 × (−0,25) = −3 000.'],
    ],
  ),
];

const ACTE_4: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-11-A4-01-QUESTION',
      titre: 'Vote : une nouvelle touche',
      dureeMinutes: 4,
      concepts: ['logarithme-neperien'],
      notes: moteur.puces(
        '« Environ 2 » : ln fait le chemin inverse de eˣ.',
        '« x = ln 50 » : vérifier en tapant e^(ln 50).',
      ),
    },
    [
      moteur.vote(
        'b1-11-a4-vote-inverse',
        'logarithme-neperien',
        false,
        'e² ≈ 7,39. Que donne la touche ln pour 7,39 ?',
        'Environ 2',
        [
          ['Environ 0,87', TOUCHE_LOG],
          ['Environ 2,72', DIVISION, LA_TOUCHE_LN],
        ],
      ),
      moteur.vote(
        'b1-11-a4-vote-inconnue',
        'resolution-par-logarithme',
        false,
        'On cherche x tel que eˣ = 50. Que calculer ?',
        'x = ln 50',
        [
          ['x = 50 ÷ e', DIVISION],
          ['x = log 50', TOUCHE_LOG],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-11-A4-02-GRAPHE-LOGARITHME',
      titre: 'Le logarithme redresse la courbe',
      concepts: ['logarithme-neperien', 'ajustement-exponentiel'],
    },
    'chart',
    {
      title: 'Le logarithme redresse la courbe',
      caption: 'y double à chaque pas : 10, 20, 40, 80 et 160. On trace ln y.',
      kind: 'line',
      labels: ['x = 0', 'x = 1', 'x = 2', 'x = 3', 'x = 4'],
      series: [
        {
          label: 'ln y',
          values: [2.3, 3, 3.69, 4.38, 5.08],
          tone: 'teal',
        },
      ],
      reading:
        'y double à chaque pas, ln y monte toujours d’environ 0,69 : les points sont alignés.',
      source: SOURCE_DES_EXEMPLES,
      description:
        'Cinq points alignés qui montent, pour y = 10, 20, 40, 80 et 160. ln y vaut 2,30 ; 3 ; 3,69 ; 4,38 et 5,08.',
    },
    'Question : « Pourquoi 0,69 ? » C’est ln 2.',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_DU_LOGARITHME,
      titre: 'Cours : le logarithme',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: [
        'logarithme-neperien',
        'resolution-par-logarithme',
        'ajustement-exponentiel',
      ],
      notes: moteur.puces('ln n’existe que pour un nombre positif.'),
    },
    'lesson',
    {
      title: 'Le logarithme',
      blocks: [
        {
          kind: 'definition',
          title: 'La touche ln',
          text: 'ln y est le nombre x tel que eˣ = y.',
        },
        {
          kind: 'method',
          title: 'Trouver x dans l’exposant',
          text: 'On isole l’exponentielle, puis on applique ln. Pour « au moins », on arrondit au-dessus.',
          formula: 'ae^(kx) = s ; e^(kx) = s ÷ a ; x = ln(s ÷ a) ÷ k',
        },
        {
          kind: 'method',
          title: 'Changer de variable',
          text: 'On ajuste z, puis on revient à y. x est le rang. r proche de 1 ou −1 : points bien alignés.',
          formula: 'z = ln y ; z = ax + b ; y = e^z',
        },
      ],
    },
  ),
  moteur.exempleGuide(
    {
      screenId: 'B1-11-A4-04-EXEMPLE',
      titre: 'Exemple guidé : le club de Rennes',
      dureeMinutes: 4,
      concepts: ['resolution-par-logarithme'],
    },
    {
      id: 'b1-11-a4-exemple-rennes',
      enonce: `Un club a P(x) = 300e^(0,05x) membres, x en mois. Au bout de combien de mois entiers en a-t-il au moins 600 ? ${DONNEES_FICTIVES}`,
      etapes: [
        {
          id: 'isoler',
          intitule: 'Isoler l’exponentielle',
          raisonnement: '600 ÷ 300 = 2, donc e^(0,05x) ≥ 2.',
          invite: 'Par quel nombre diviser ?',
        },
        {
          id: 'logarithme',
          intitule: 'Appliquer ln',
          raisonnement: '0,05x ≥ ln 2, soit environ 0,6931.',
          invite: 'Comment faire descendre x de l’exposant ?',
        },
        {
          id: 'diviser',
          intitule: 'Diviser par k',
          raisonnement:
            '0,6931 ÷ 0,05 = 13,862 : x doit dépasser 13,86 environ.',
          invite: 'Que reste-t-il à faire ?',
        },
        {
          id: 'conclure',
          intitule: 'Conclure',
          raisonnement:
            '13 mois : environ 575 membres. 14 mois : 604. Il faut 14 mois.',
          invite: 'Quel est le premier mois entier qui convient ?',
        },
      ],
    },
    'S’arrêter sur l’étape 2 : « 0,05x ≥ 2 » oublie ln.',
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-11-A4-05-EXERCICE',
      titre: 'Exercice 3 — Le cap d’Angers et de Laval',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 6,
      concepts: ['resolution-par-logarithme', 'ajustement-exponentiel'],
      notes: moteur.puces(
        'Exiger la ligne « e^(kx) = … » avant la touche ln.',
        'Papier : exercice 3 du livret.',
      ),
      proprietes: {
        intitule: 'Exercice 3 — Le cap d’Angers et de Laval',
        consigne: `Angers : A(x) = 250e^(0,03x) joueurs, x en mois. Laval : z = ln y, y étant le nombre de joueurs, et z = 0,2x + 4,6. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-11-a4-angers-x',
            'resolution-par-logarithme',
            'Angers : résoudre A(x) = 1 000. Arrondir x au dixième.',
            'mois',
            46.2,
            moteur.UNE_DECIMALE,
            '46,2',
            [
              [133.3, DIVISION],
              [20.1, TOUCHE_LOG],
            ],
          ),
          moteur.numerique(
            'b1-11-a4-angers-mois',
            'resolution-par-logarithme',
            'Angers : au bout de combien de mois entiers a-t-on au moins 1 000 joueurs ?',
            'mois',
            47,
            moteur.TOLERANCE_NULLE,
            '47',
            [
              [46, SEUIL, TESTER_LES_ENTIERS],
              [134, DIVISION],
            ],
          ),
          moteur.numerique(
            'b1-11-a4-laval',
            'ajustement-exponentiel',
            'Laval : combien de joueurs pour x = 10 ? Arrondir à l’unité.',
            'joueurs',
            735,
            moteur.A_L_UNITE,
            '735',
            [
              [6.6, RESTER_EN_Z],
              [18, PRODUIT],
            ],
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: [
        'Revenir à la mission : ln(2,5) ÷ 0,08 ≈ 11,5, donc 1 000 inscrits au bout de 12 mois.',
      ],
    },
    [
      [
        'b1-11-a4-angers-x',
        '1 000 ÷ 250 = 4, donc 0,03x = ln 4 ≈ 1,3863. Puis 1,3863 ÷ 0,03 = 46,21.',
      ],
      ['b1-11-a4-angers-mois', '46 mois ne suffisent pas, 47 suffisent.'],
      ['b1-11-a4-laval', '0,2 × 10 + 4,6 = 6,6, puis y = e^6,6 ≈ 735,1.'],
    ],
  ),
  ...annaleEnParties(
    moteur.corrigeSurPlace(
      {
        screenId: 'B1-11-A4-06-CAS-NEUF',
        titre: 'Annale : les naissances du parc, Polynésie 2023',
        diffusion: 'seance',
        brique: 'questionnaire',
        dureeMinutes: 12,
        concepts: [
          'logarithme-neperien',
          'correlation',
          'ajustement-exponentiel',
        ],
        notes: moteur.puces(
          'Conditions d’examen : seul, en silence, calculatrice permise.',
          'Questions 2 et 3 : menu statistique, rangs en x, z en y.',
          'Des naissances se comptent : on arrondit à l’unité.',
          'Papier : l’annale, avec le tableau à compléter.',
        ),
        proprietes: {
          intitule: 'Annale : les naissances du parc, Polynésie 2023',
          regime: 'focus',
          ordre: 'fixe',
          questions: [
            moteur.numerique(
              'b1-11-a4-annale-z-2018',
              'logarithme-neperien',
              '1. « Calculer les valeurs de zᵢ, qui permettent de compléter le tableau ci-dessus pour les années 2018 et 2021. Arrondir les résultats à 0,001 près. » Saisir la valeur de 2018.',
              null,
              6.469,
              moteur.TROIS_DECIMALES,
              '6,469',
              [
                [2.81, TOUCHE_LOG],
                [237.282, DIVISION, LA_TOUCHE_LN],
              ],
            ),
            moteur.numerique(
              'b1-11-a4-annale-z-2021',
              'logarithme-neperien',
              'Même question 1. : saisir la valeur de 2021.',
              null,
              7.435,
              moteur.TROIS_DECIMALES,
              '7,435',
              [
                [3.229, TOUCHE_LOG],
                [623.556, DIVISION, LA_TOUCHE_LN],
              ],
            ),
            moteur.numerique(
              'b1-11-a4-annale-correlation',
              'correlation',
              '2. a. « Déterminer le coefficient de corrélation linéaire, arrondi à 0,001 près, de la série statistique (xᵢ ; zᵢ). »',
              null,
              0.991,
              moteur.TROIS_DECIMALES,
              '0,991',
              [
                [0.286, PENTE_POUR_CORRELATION],
                [6.226, PENTE_POUR_CORRELATION],
              ],
            ),
            moteur.vote(
              'b1-11-a4-annale-serie',
              'correlation',
              true,
              '2. b. « Comparer les coefficients de corrélation linéaire des séries (xᵢ ; yᵢ) et (xᵢ ; zᵢ) et préciser pour quelle série un ajustement affine est-il le plus pertinent. »',
              'La série (xᵢ ; zᵢ)',
              [
                ['La série (xᵢ ; yᵢ)', PENTE_POUR_CORRELATION],
                ['Les deux séries autant', CORRELATION_AU_SIGNE],
              ],
            ),
            moteur.numerique(
              'b1-11-a4-annale-a',
              'ajustement-exponentiel',
              '3. « Déterminer l’équation de la droite de régression de z en x, par la méthode des moindres carrés, sous la forme z = ax + b, où les coefficients a et b seront arrondis à 0,001 près. » Saisir a.',
              null,
              0.286,
              moteur.TROIS_DECIMALES,
              '0,286',
              [
                [3.436, SERIES_INVERSEES],
                [6.226, SERIES_INVERSEES],
              ],
            ),
            moteur.numerique(
              'b1-11-a4-annale-b',
              'ajustement-exponentiel',
              'Même question 3. : saisir b.',
              null,
              6.226,
              moteur.TROIS_DECIMALES,
              '6,226',
              [
                [-21.357, SERIES_INVERSEES],
                [0.286, SERIES_INVERSEES],
              ],
            ),
            moteur.vote(
              'b1-11-a4-annale-rang',
              'ajustement-exponentiel',
              true,
              'Question ajoutée par le cours, pour préparer la 4. : quelle valeur de x correspond à l’année 2023 ?',
              'x = 6',
              [
                ['x = 5', ANNEE_POUR_RANG],
                ['x = 2023', ANNEE_POUR_RANG],
              ],
            ),
            moteur.numerique(
              'b1-11-a4-annale-naissances',
              'ajustement-exponentiel',
              '4. « On décide d’approcher ce nuage de points par la droite d’équation : z = 0,29x + 6,23. Calculer le nombre de naissances envisageables en 2023 selon ce modèle d’évolution. » Arrondir à l’unité.',
              'naissances',
              2893,
              moteur.A_L_UNITE,
              '2 893',
              [
                [7.97, RESTER_EN_Z],
                [2165, ANNEE_POUR_RANG],
              ],
            ),
          ],
        },
      },
      {
        minutes: 3,
      },
      [
        ['b1-11-a4-annale-z-2018', 'ln 645 ≈ 6,469, avec la touche ln.'],
        ['b1-11-a4-annale-z-2021', 'ln 1 695 ≈ 7,435.'],
        [
          'b1-11-a4-annale-correlation',
          'r ≈ 0,991, avec les rangs en x et les z en y.',
        ],
        [
          'b1-11-a4-annale-serie',
          '0,991 est plus proche de 1 que 0,958 : points mieux alignés.',
        ],
        ['b1-11-a4-annale-a', 'a ≈ 0,2858, soit 0,286.'],
        ['b1-11-a4-annale-b', 'La calculatrice donne b ≈ 6,226.'],
        ['b1-11-a4-annale-rang', '2017 a le rang 0 : 2023 − 2017 = 6.'],
        [
          'b1-11-a4-annale-naissances',
          '0,29 × 6 + 6,23 = 7,97, puis y = e^7,97 ≈ 2 892,9, soit 2 893 naissances.',
        ],
      ],
    ),
    DECOUPE_DE_L_ANNALE,
  ),
];

const REMEDIATIONS: ContenuDeCours['remediations'] = {
  [EXPOSANT]: COURS_DE_LA_DERIVEE,
  [CONSTANTE]: COURS_DE_LA_DERIVEE,
  [VALEUR_ET_PENTE]: COURS_DE_LA_DERIVEE,
  [SIGNE_DE_F]: COURS_DE_LA_DERIVEE,
  [ABSCISSE]: COURS_DE_LA_DERIVEE,
  [AJOUTER_OU_MULTIPLIER]: COURS_DE_L_EXPONENTIELLE,
  [COEFFICIENT_POUR_TAUX]: COURS_DE_L_EXPONENTIELLE,
  [PRODUIT]: COURS_DE_L_EXPONENTIELLE,
  [SIGNE_DE_K]: COURS_DE_L_EXPONENTIELLE,
  [K_POUR_TAUX]: COURS_DE_L_EXPONENTIELLE,
  [DERIVEE_SANS_K]: COURS_DE_L_EXPONENTIELLE,
  [DIVISION]: COURS_DU_LOGARITHME,
  [TOUCHE_LOG]: COURS_DU_LOGARITHME,
  [SEUIL]: COURS_DU_LOGARITHME,
  [RESTER_EN_Z]: COURS_DU_LOGARITHME,
  [PENTE_POUR_CORRELATION]: COURS_DU_LOGARITHME,
  [CORRELATION_AU_SIGNE]: COURS_DU_LOGARITHME,
  [SERIES_INVERSEES]: COURS_DU_LOGARITHME,
  [ANNEE_POUR_RANG]: COURS_DU_LOGARITHME,
};

export const COURS_B1_11 = moteur.coursB1(
  [ACTE_1, ACTE_2, ACTE_3, ACTE_4, ACTE_5],
  REMEDIATIONS,
  [GRAVURE_DE_L_ACCROCHE],
  {
    slug: 'b1-11-suivre-une-croissance',
    titre: 'Suivre une croissance',
    gabarit: 'v4',
    concepts: [...CONCEPTS_DU_COURS],
  },
);
