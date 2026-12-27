import type { ContenuDeCours } from '../../../../domain/cours/stockage/CoursStocke';
import * as moteur from '../../briques';
import { GRAVURE_DE_HOLLERITH as GRAVURE_DE_L_ACCROCHE } from '../../gravures';
import { DONNEES_FICTIVES } from '../b1-01/b1-01.donnees';
import { ACTE_5 } from './b1-07.acte-5';
import {
  ANNEE,
  BORNE,
  CONCEPTS_DU_COURS,
  CONDITION,
  DERNIER_TERME,
  FEUILLE_DU_BAIL,
  FORMULE_DU_CUMUL,
  FORMULE_DU_LOYER,
  NATURE,
  NOMBRE_DE_TERMES,
  NON_FIGEE,
  RANG,
  SENS,
  SEUIL,
  TAUX,
  TAUX_ADDITIONNES,
} from './b1-07.donnees';

const COURS_DU_SEUIL = 'B1-07-A2-03-COURS';
const COURS_DU_CUMUL = 'B1-07-A3-03-COURS';
const COURS_DE_LA_BOUCLE = 'B1-07-A4-03-COURS';
const SOURCE_DES_EXEMPLES = 'Exemple de cours, données fictives.';

const ENONCE_DE_L_ANNALE = [
  'BTS Comptabilité et gestion, Polynésie, mai 2026, exercice 1 : introduction, puis partie C. Énoncé officiel. Le titre de l’algorithme est ajouté par le cours. Dans les questions, les phrases entre guillemets sont celles du sujet ; le reste est ajouté par le cours.',
  'La Commission Nationale de l’Informatique et des Libertés (CNIL) est un organisme chargé de veiller à la protection des données personnelles contenues dans les fichiers numériques ou papiers. Pour cela, elle effectue des contrôles et a un pouvoir de mise en demeure et de sanction. Le but de cet exercice est de s’intéresser à certaines des activités de la CNIL sur les dernières années.',
  'On suppose dans cette question qu’à partir de l’année 2024, le nombre de sanctions va augmenter tous les ans de 69 %.',
  'On décide de modéliser ce nombre par une suite (uₙ) où uₙ désigne le nombre de sanctions prises pour l’année (2024 + n). On a ainsi : u₀ = 87.',
  'Algorithme de la question 4 :',
  '1. N ← 0',
  '2. U ← 87',
  '3. Tant que U ≤ 5 000',
  '4. N ← …',
  '5. U ← …',
  '6. Fin Tant que',
  '7. N ← N + 2024',
].join('\n');

const ACTE_1: moteur.Acte = [
  moteur.ecranV2(
    {
      screenId: 'B1-07-A1-01-ACCROCHE',
      titre: 'Seuils, cumuls et algorithmes',
      diffusion: 'catalogue',
      dureeMinutes: 1,
      concepts: ['algorithme-de-seuil', 'somme-de-termes'],
      notes: moteur.puces(
        'Écrire au tableau l’adresse et le code de séance.',
        'Annoncer le chemin de chaque notion : on essaie, on comprend, on refait sur un cas neuf.',
        'Annoncer les deux pauses de 15 minutes, après l’acte 2 et après l’acte 3.',
        'Raconter : en 1890, les machines de Hollerith comptent les fiches du recensement américain. Une machine répète le même geste, à condition de savoir quand s’arrêter.',
      ),
    },
    'hero',
    {
      title: 'Seuils, cumuls et algorithmes',
      subtitle:
        'Quand la salle sera-t-elle trop petite ? Quand le budget sera-t-il dépensé ? Et comment le faire chercher par une machine ?',
      bgImage: GRAVURE_DE_L_ACCROCHE.chemins[0],
      bgImageAlt:
        'Gravure de 1890 : des employés devant les machines électriques de Hollerith qui comptent les fiches du recensement',
    },
  ),
  {
    screenId: 'B1-07-A1-02-MISSION',
    titre: 'Votre mission : prévenir Inès à temps',
    diffusion: 'seance',
    brique: 'fp-pro',
    dureeMinutes: 6,
    concepts: ['algorithme-de-seuil', 'somme-de-termes'],
    notes: moteur.puces(
      'Lecture à voix haute (1 min), 4 min d’écriture individuelle, 1 min de mise en commun au pupitre.',
      'Faire souligner « en tout » : c’est le mot qui change le calcul.',
      'Question 3 : ne pas trancher, c’est la troisième notion.',
      'Papier : trois lignes d’écriture dans le livret.',
    ),
    proprietes: {
      metier:
        'Alternant·e assistant·e de gestion — Partie Libre (boutiques-bars à jeux, 40 salariés, Nantes)',
      situation: [
        'Mardi, 9 h. Inès Marchal, la gérante, veut être prévenue avant les ennuis.',
        'Club de Nantes : 240 adhérents en 2025, et 35 adhérents de plus chaque année. La salle en accueille 600 au plus.',
        'Boutique d’Angers : 9 000 € de loyer la première année, et 4 % de plus chaque année. Inès a mis 50 000 € de côté pour payer les loyers.',
        DONNEES_FICTIVES,
      ].join('\n'),
      geste: null,
      consequence: null,
      questionsLibres: [
        {
          id: 'b1-07-a1-mission:salle',
          question:
            'Comment trouver l’année où la salle du club devient trop petite ?',
          placeholder: 'Je calculerais…',
        },
        {
          id: 'b1-07-a1-mission:loyers',
          question:
            'Pour savoir quand les 50 000 € seront dépensés en tout, que faut-il calculer ?',
          placeholder: 'Il faut…',
        },
        {
          id: 'b1-07-a1-mission:machine',
          question:
            'Une machine sait calculer une ligne, puis la suivante. Quelle consigne lui donner pour qu’elle s’arrête au bon moment ?',
          placeholder: 'Continue tant que…',
        },
      ],
    },
  },
];

const ACTE_2: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-07-A2-01-QUESTION',
      titre: 'Vote : quand y arrive-t-on ?',
      dureeMinutes: 4,
      concepts: ['algorithme-de-seuil'],
      notes: moteur.puces(
        'Correction de « 5 semaines » : 100 € après 4 semaines, 115 € après 5.',
        'Correction de « Le rang 4 » : 3, 6, 12, 24, 48. Le premier nombre porte le rang 0.',
      ),
    },
    [
      moteur.vote(
        'b1-07-a2-vote-cagnotte',
        'algorithme-de-seuil',
        false,
        'Une cagnotte contient 40 € et reçoit 15 € par semaine. Après combien de semaines contient-elle au moins 110 € ?',
        '5 semaines',
        [
          ['4 semaines', SEUIL],
          ['4,67 semaines', SEUIL],
        ],
      ),
      moteur.vote(
        'b1-07-a2-vote-double',
        'algorithme-de-seuil',
        false,
        'u₀ = 3 et on double à chaque rang. Quel est le premier rang où l’on dépasse 40 ?',
        'Le rang 4',
        [
          ['Le rang 3', SEUIL],
          ['Le rang 5', RANG],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-07-A2-02-GRAPHE-SEUIL',
      titre: 'Le premier point au-dessus de la ligne',
      concepts: ['algorithme-de-seuil'],
    },
    'chart',
    {
      title: 'Le premier point au-dessus de la ligne',
      caption: 'Visiteurs de la soirée jeux, du rang 0 au rang 5',
      kind: 'line',
      unit: 'visiteurs',
      labels: ['0', '1', '2', '3', '4', '5'],
      series: [
        {
          label: 'Visiteurs',
          values: [70, 95, 120, 145, 170, 195],
          tone: 'ink',
        },
        {
          label: 'Places assises',
          values: [160, 160, 160, 160, 160, 160],
          tone: 'teal',
        },
      ],
      reading:
        'Au rang 3, il reste des places. Au rang 4, il en manque : c’est le premier rang au-dessus de la ligne.',
      source: SOURCE_DES_EXEMPLES,
      description:
        'Des points alignés qui montent : 70, 95, 120, 145, 170 et 195 visiteurs, du rang 0 au rang 5. Une ligne horizontale à 160 places. Le point du rang 4 est le premier au-dessus.',
    },
    'Question : « La droite coupe la ligne entre deux rangs. Lequel garde-t-on ? » Le second.',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_DU_SEUIL,
      titre: 'Cours : chercher un seuil',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['algorithme-de-seuil'],
      notes: moteur.puces(
        'Faire dire la preuve à voix haute : « avant, non ; maintenant, oui ».',
        'Rappeler que l’année se déduit du rang : une copie qui donne le rang à la place de l’année perd le point.',
      ),
    },
    'lesson',
    {
      title: 'Chercher un seuil',
      blocks: [
        {
          kind: 'method',
          title: 'Essayer des rangs',
          text: 'On écrit uₙ, on essaie des rangs, on garde le premier qui convient.',
          formula:
            'on ajoute r : uₙ = u₀ + n × r\ntaux t, négatif si baisse : uₙ = u₀ × (1 + t)ⁿ',
        },
        {
          kind: 'property',
          title: 'La preuve',
          text: 'Si la suite monte toujours, ou descend toujours : le rang d’avant ne convient pas, celui-ci convient.',
          formula: 'année = année du rang 0 + rang',
        },
        {
          kind: 'definition',
          title: 'Les mots',
          text: '« Atteindre » compte la limite, « dépasser » ne la compte pas.',
          formula:
            'en montant, atteindre s : uₙ ≥ s\ndépasser s : uₙ > s\npasser sous s : uₙ < s',
        },
      ],
    },
  ),
  moteur.exempleGuide(
    {
      screenId: 'B1-07-A2-04-EXEMPLE',
      titre: 'Exemple guidé : la chaîne vidéo de Tours',
      dureeMinutes: 4,
      concepts: ['algorithme-de-seuil', 'suite-geometrique'],
    },
    {
      id: 'b1-07-a2-exemple-chaine',
      enonce: `La chaîne vidéo de Tours a 900 abonnés en 2025, puis 12 % de plus chaque année. En quelle année dépasse-t-elle 1 500 abonnés ? ${DONNEES_FICTIVES}`,
      etapes: [
        {
          id: 'formule',
          intitule: 'La formule',
          raisonnement:
            'Rang 0 en 2025. Ajouter 12 %, c’est multiplier par 1,12 : uₙ = 900 × 1,12ⁿ.',
          invite: 'Comment s’écrit uₙ ?',
        },
        {
          id: 'essais',
          intitule: 'Les essais',
          raisonnement:
            'Rang 4 : 900 × 1,12⁴ ≈ 1 416. Rang 5 : 900 × 1,12⁵ ≈ 1 586.',
          invite: 'Quels rangs encadrent 1 500 ?',
        },
        {
          id: 'preuve',
          intitule: 'La preuve',
          raisonnement:
            '1 416 ne dépasse pas 1 500, 1 586 le dépasse : le premier rang est 5.',
          invite: 'Quel rang garder ?',
        },
        {
          id: 'annee',
          intitule: 'L’année',
          raisonnement:
            '2025 + 5 = 2030 : la chaîne dépasse 1 500 abonnés en 2030.',
          invite: 'Quelle année écrire dans la réponse ?',
        },
      ],
    },
    'S’arrêter sur l’étape 2 : montrer à la calculatrice comment changer seulement l’exposant.',
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-07-A2-05-EXERCICE',
      titre: 'Exercice 1 — La salle du club et le logiciel',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 8,
      concepts: [
        'algorithme-de-seuil',
        'suite-arithmetique',
        'suite-geometrique',
      ],
      notes: moteur.puces(
        'Faire écrire uₙ et pₙ avant tout essai.',
        'Papier : exercice 1 du livret.',
      ),
      proprietes: {
        intitule: 'Exercice 1 — La salle du club et le logiciel',
        consigne: `Club de Nantes : 240 adhérents en 2025, puis 35 de plus chaque année. uₙ est l’effectif de l’année 2025 + n. Logiciel de caisse : 1 200 € en 2025, puis 5 % de plus chaque année. pₙ est son prix de l’année 2025 + n. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-07-a2-rang-club',
            'algorithme-de-seuil',
            'Quel est le premier rang n où l’effectif du club dépasse 600 adhérents ?',
            null,
            11,
            moteur.TOLERANCE_NULLE,
            '11',
            [
              [10, SEUIL],
              [12, RANG],
            ],
          ),
          moteur.numerique(
            'b1-07-a2-annee-club',
            'algorithme-de-seuil',
            'En quelle année l’effectif du club dépasse-t-il 600 adhérents pour la première fois ?',
            null,
            2036,
            moteur.TOLERANCE_NULLE,
            '2036',
            [
              [2035, SEUIL],
              [11, ANNEE],
            ],
          ),
          moteur.numerique(
            'b1-07-a2-rang-logiciel',
            'algorithme-de-seuil',
            'Quel est le premier rang n où le prix du logiciel dépasse 2 500 € ?',
            null,
            16,
            moteur.TOLERANCE_NULLE,
            '16',
            [
              [15, SEUIL],
              [22, TAUX_ADDITIONNES],
            ],
          ),
          moteur.vote(
            'b1-07-a2-preuve',
            'algorithme-de-seuil',
            true,
            'Une suite (vₙ) est croissante. On affirme : « 9 est le premier rang où elle dépasse 300 ». Quels calculs le prouvent ?',
            'v₈ = 290 et v₉ = 320',
            [
              ['v₉ = 320', SEUIL],
              ['v₉ = 320 et v₁₀ = 350', SEUIL],
            ],
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: [
        'Revenir à la question 1 de la mission : la salle devient trop petite en 2036, avec 625 adhérents.',
      ],
    },
    [
      [
        'b1-07-a2-rang-club',
        'Rang 10 : 240 + 10 × 35 = 590, la salle suffit. Rang 11 : 240 + 11 × 35 = 625, elle ne suffit plus.',
      ],
      ['b1-07-a2-annee-club', 'Le rang 0 est 2025 : 2025 + 11 = 2036.'],
      [
        'b1-07-a2-rang-logiciel',
        'Rang 15 : 1 200 × 1,05¹⁵ ≈ 2 494,71. Rang 16 : 1 200 × 1,05¹⁶ ≈ 2 619,45. Ajouter 60 € par an mènerait au rang 22 : trop tard.',
      ],
      [
        'b1-07-a2-preuve',
        'Il faut les deux : au rang 8, la suite ne dépasse pas 300 ; au rang 9, elle le dépasse.',
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-07-A2-06-CAS-NEUF',
      titre: 'Cas neuf : revendre la machine à cartes',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 6,
      concepts: ['algorithme-de-seuil', 'suite-geometrique'],
      notes: moteur.puces(
        'La suite descend : la preuve reste la même, « avant, non ; maintenant, oui ».',
        'Papier : cas neuf 1 du livret.',
        'Transition : « Et si la limite porte sur tout ce qu’on a déjà payé ? »',
      ),
      proprietes: {
        intitule: 'Cas neuf : revendre la machine à cartes',
        consigne: `Une machine à cartes est achetée 6 000 € en 2023. Elle perd 18 % de sa valeur chaque année. Inès la revend la première année où sa valeur passe sous 2 500 €. wₙ est la valeur de l’année 2023 + n. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b1-07-a2-neuf-inegalite',
            'algorithme-de-seuil',
            true,
            'Quelle inégalité traduit « la valeur passe sous 2 500 € » ?',
            'wₙ < 2 500',
            [
              ['wₙ ≤ 2 500', BORNE],
              ['wₙ > 2 500', SENS],
            ],
          ),
          moteur.vote(
            'b1-07-a2-neuf-formule',
            'suite-geometrique',
            true,
            'Quelle formule donne wₙ ?',
            'wₙ = 6 000 × 0,82ⁿ',
            [
              ['wₙ = 6 000 × 0,18ⁿ', TAUX],
              ['wₙ = 6 000 × 1,18ⁿ', SENS],
            ],
          ),
          moteur.numerique(
            'b1-07-a2-neuf-annee',
            'algorithme-de-seuil',
            'En quelle année Inès revend-elle la machine ?',
            null,
            2028,
            moteur.TOLERANCE_NULLE,
            '2028',
            [
              [2027, SEUIL],
              [5, ANNEE],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b1-07-a2-neuf-inegalite',
        'À 2 500 € pile, la valeur n’est pas encore sous 2 500 € : l’inégalité est stricte.',
      ],
      [
        'b1-07-a2-neuf-formule',
        'Perdre 18 %, c’est garder 82 % : 1 − 0,18 = 0,82.',
      ],
      [
        'b1-07-a2-neuf-annee',
        'Rang 4 : 6 000 × 0,82⁴ ≈ 2 712,73. Rang 5 : 6 000 × 0,82⁵ ≈ 2 224,44. Le premier rang est 5, donc 2023 + 5 = 2028.',
      ],
    ],
  ),
];

const ACTE_3: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-07-A3-01-QUESTION',
      titre: 'Vote : ce mois-ci ou en tout ?',
      dureeMinutes: 4,
      concepts: ['somme-de-termes'],
      notes: moteur.puces(
        'Correction de « 36 € » : 10, 12 et 14 €, additionnés.',
        'Correction de « La troisième » : 50, puis 110, puis 180 €.',
      ),
    },
    [
      moteur.vote(
        'b1-07-a3-vote-abonnement',
        'somme-de-termes',
        false,
        'Un abonnement coûte 10 € le premier mois, puis 2 € de plus chaque mois. Combien a-t-on payé en tout après 3 mois ?',
        '36 €',
        [
          ['14 €', DERNIER_TERME],
          ['22 €', NOMBRE_DE_TERMES],
        ],
      ),
      moteur.vote(
        'b1-07-a3-vote-dons',
        'somme-de-termes',
        false,
        'Une association fait quatre collectes : 50 €, 60 €, 70 €, puis 80 €. À quelle collecte le total atteint-il 150 € ?',
        'La troisième',
        [
          ['La deuxième', SEUIL],
          ['Aucune des quatre', DERNIER_TERME],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-07-A3-02-GRAPHE-CUMUL',
      titre: 'La recette du mois et le total',
      concepts: ['somme-de-termes'],
    },
    'chart',
    {
      title: 'La recette du mois et le total',
      caption: 'Cinq mois de tombola, 10 € de plus chaque mois',
      kind: 'bars',
      unit: '€',
      labels: ['Mois 1', 'Mois 2', 'Mois 3', 'Mois 4', 'Mois 5'],
      series: [
        { label: 'Recette du mois', values: [20, 30, 40, 50, 60], tone: 'ink' },
        {
          label: 'Total depuis le début',
          values: [20, 50, 90, 140, 200],
          tone: 'teal',
        },
      ],
      reading:
        'Le total dépasse 120 € au quatrième mois. Aucune recette du mois ne va jusque-là.',
      source: SOURCE_DES_EXEMPLES,
      description:
        'Deux séries de barres sur cinq mois. Recette du mois : 20, 30, 40, 50 et 60 €. Total depuis le début : 20, 50, 90, 140 et 200 €.',
    },
    'Question : « Comment passe-t-on d’un total au suivant ? » On ajoute la recette du nouveau mois.',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_DU_CUMUL,
      titre: 'Cours : cumuler jusqu’à un seuil',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['somme-de-termes', 'tableur'],
      notes: moteur.puces(
        'Refaire le geste sur le graphique : un total, plus la barre d’après, donne le total suivant.',
        'Rappeler les $ du premier cours : une référence qui ne doit pas descendre se fige.',
      ),
    },
    'lesson',
    {
      title: 'Cumuler jusqu’à un seuil',
      blocks: [
        {
          kind: 'definition',
          title: 'Le cumul',
          text: 'Le cumul additionne tous les termes depuis le premier.',
          formula: 'Sₙ = u₁ + u₂ + … + uₙ',
        },
        {
          kind: 'method',
          title: 'Ligne après ligne',
          text: 'Le premier cumul est le premier terme. Ensuite, on ajoute à chaque ligne le terme de la ligne.',
          formula: 'S₁ = u₁\nSₙ₊₁ = Sₙ + uₙ₊₁',
        },
        {
          kind: 'property',
          title: 'Budget total',
          text: '« En tout » : on compare le cumul à la limite, jamais le terme.',
          formula: 'premier n où Sₙ > budget',
        },
      ],
    },
  ),
  moteur.exempleGuide(
    {
      screenId: 'B1-07-A3-04-EXEMPLE',
      titre: 'Exemple guidé : le projecteur de Théo',
      dureeMinutes: 4,
      concepts: ['somme-de-termes'],
    },
    {
      id: 'b1-07-a3-exemple-projecteur',
      enonce: `Théo met 80 € de côté en janvier. Chaque mois, il verse 10 € de plus que le mois d’avant. En quel mois a-t-il assez pour un projecteur à 450 € ? ${DONNEES_FICTIVES}`,
      etapes: [
        {
          id: 'question',
          intitule: 'Terme ou cumul ?',
          raisonnement:
            'Théo paie avec tout ce qu’il a mis de côté : on compare le cumul à 450 €.',
          invite: 'Que compare-t-on à 450 € ?',
        },
        {
          id: 'termes',
          intitule: 'Les versements',
          raisonnement:
            'Janvier 80 €, février 90 €, mars 100 €, avril 110 €, mai 120 €.',
          invite: 'Combien verse-t-il chaque mois ?',
        },
        {
          id: 'cumuls',
          intitule: 'Les cumuls',
          raisonnement:
            '80 ; 80 + 90 = 170 ; 170 + 100 = 270 ; 270 + 110 = 380 ; 380 + 120 = 500.',
          invite: 'Combien a-t-il en tout après chaque mois ?',
        },
        {
          id: 'conclure',
          intitule: 'La preuve',
          raisonnement:
            'En avril, 380 € ne suffisent pas. En mai, 500 € suffisent : Théo achète en mai.',
          invite: 'Quel mois garder ?',
        },
      ],
    },
    'S’arrêter sur l’étape 3 : chaque cumul repart du précédent, on ne recommence jamais l’addition.',
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-07-A3-05-EXERCICE',
      titre: FEUILLE_DU_BAIL.plan.intitule,
      diffusion: 'seance',
      brique: 'fp-sheet',
      dureeMinutes: 9,
      concepts: ['tableur', 'somme-de-termes'],
      notes: moteur.puces(
        'Faire écrire C2 et C3 sur papier avant de les taper : la première ligne n’a pas de cumul au-dessus.',
        'Erreurs à chercher : taux non figé ; loyer recopié à la place du cumul.',
        'Papier : formules écrites sur la copie avec la grille des cellules.',
      ),
      proprietes: {
        modalite: 'solo',
        plan: FEUILLE_DU_BAIL.plan,
        questions: [
          moteur.questionDeFeuille(
            FEUILLE_DU_BAIL.plan,
            FEUILLE_DU_BAIL.attendus,
            'somme-de-termes',
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: [
        'Revenir à la question 2 de la mission : faire lire la colonne C. Le cumul est de 48 746,90 € la cinquième année et de 59 696,78 € la sixième : les 50 000 € sont dépensés pendant la sixième année.',
      ],
    },
    [
      [
        'B3 à B9',
        `${FORMULE_DU_LOYER}, recopiée vers le bas : le loyer du dessus change de ligne, le taux reste en F1 grâce aux $.`,
      ],
      ['C2', '=B2 : après une année, le total payé est le premier loyer.'],
      [
        'C3 à C9',
        `${FORMULE_DU_CUMUL}, recopiée vers le bas : le cumul du dessus, plus le loyer de la ligne.`,
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-07-A3-06-CAS-NEUF',
      titre: 'Cas neuf : le budget de la campagne',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 7,
      concepts: ['somme-de-termes', 'tableur'],
      notes: moteur.puces(
        'Faire tenir deux colonnes au brouillon : facture du mois, cumul.',
        'Papier : cas neuf 2 du livret.',
        'Transition : « Une machine peut-elle descendre la colonne à votre place ? »',
      ),
      proprietes: {
        intitule: 'Cas neuf : le budget de la campagne',
        consigne: `Une agence facture 300 € le premier mois, puis 25 € de plus chaque mois. Le budget de la campagne est de 2 000 € en tout. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-07-a3-neuf-quatre-mois',
            'somme-de-termes',
            'Combien a-t-on payé en tout après 4 mois ?',
            '€',
            1350,
            moteur.DEUX_DECIMALES,
            '1 350',
            [
              [375, DERNIER_TERME],
              [975, NOMBRE_DE_TERMES],
            ],
          ),
          moteur.numerique(
            'b1-07-a3-neuf-depasse',
            'somme-de-termes',
            'Combien a-t-on payé en tout à la fin du mois où le budget est dépassé ?',
            '€',
            2175,
            moteur.DEUX_DECIMALES,
            '2 175',
            [
              [1750, SEUIL],
              [425, DERNIER_TERME],
            ],
          ),
          moteur.vote(
            'b1-07-a3-neuf-formule',
            'tableur',
            true,
            'Au tableur, les factures sont en D et les cumuls en E, un mois par ligne. Quelle formule écrire en E7 ?',
            '=E6+D7',
            [
              ['=D6+D7', DERNIER_TERME],
              ['=E6+D6', RANG],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b1-07-a3-neuf-quatre-mois',
        'Factures : 300, 325, 350 et 375 €. Cumuls : 300 + 325 = 625 ; 625 + 350 = 975 ; 975 + 375 = 1 350.',
      ],
      [
        'b1-07-a3-neuf-depasse',
        'Cinquième mois : 1 350 + 400 = 1 750, le budget suffit. Sixième mois : 1 750 + 425 = 2 175, il est dépassé.',
      ],
      [
        'b1-07-a3-neuf-formule',
        'Le cumul du dessus est en E6, la facture de la ligne est en D7.',
      ],
    ],
  ),
];

const ACTE_4: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-07-A4-01-QUESTION',
      titre: 'Vote : quand s’arrêter ?',
      dureeMinutes: 4,
      concepts: ['algorithme-de-seuil'],
      notes: moteur.puces(
        'Correction de « Tant que le seau n’est pas plein » : on dit quand continuer, pas quand s’arrêter.',
        'Correction de « 110 » : 50, 70, 90, 110. À 90, on continue encore.',
      ),
    },
    [
      moteur.vote(
        'b1-07-a4-vote-seau',
        'algorithme-de-seuil',
        false,
        'On remplit un seau verre par verre. Quelle consigne donner ?',
        'Verse un verre tant que le seau n’est pas plein',
        [
          ['Verse un verre tant que le seau est plein', CONDITION],
          ['Verse un verre dès que le seau est plein', CONDITION],
        ],
      ),
      moteur.vote(
        'b1-07-a4-vote-sortie',
        'algorithme-de-seuil',
        false,
        'On part de 50. On ajoute 20 tant que le nombre est inférieur à 100. Sur quel nombre s’arrête-t-on ?',
        '110',
        [
          ['90', SEUIL],
          ['50', CONDITION],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-07-A4-02-GRAPHE-PASSAGES',
      titre: 'Un passage, un pas',
      concepts: ['algorithme-de-seuil'],
    },
    'chart',
    {
      title: 'Un passage, un pas',
      caption: 'Points gagnés, tant que le total est inférieur à 130',
      kind: 'line',
      unit: 'points',
      labels: ['Départ', 'Passage 1', 'Passage 2', 'Passage 3', 'Passage 4'],
      series: [
        { label: 'Points', values: [44, 68, 92, 116, 140], tone: 'ink' },
        { label: 'Limite', values: [130, 130, 130, 130, 130], tone: 'teal' },
      ],
      reading:
        'Avant chaque passage, on regarde : sous la limite, on continue. À 140, on s’arrête.',
      source: SOURCE_DES_EXEMPLES,
      description:
        'Des points alignés qui montent : 44 au départ, puis 68, 92, 116 et 140. Une ligne horizontale à 130. Le quatrième passage est le premier au-dessus.',
    },
    'Question : « Pourquoi un quatrième passage, à 116 ? » 116 est encore sous la limite.',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_DE_LA_BOUCLE,
      titre: 'Cours : la boucle « Tant que »',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['algorithme-de-seuil'],
      notes: moteur.puces(
        'Faire lire U ← U + 15 à voix haute : « U reçoit U plus 15 ». L’ancienne valeur disparaît.',
        'Dérouler au tableau : U vaut 40, 55, 70, 85, puis 100. Quatre passages, N vaut 4.',
      ),
    },
    'lesson',
    {
      title: 'La boucle « Tant que »',
      blocks: [
        {
          kind: 'definition',
          title: 'Répéter',
          text: '← se lit « reçoit ». Les lignes entre « Tant que » et « Fin » se répètent si la condition est vraie.',
          formula:
            'N ← 0\nU ← 40\nTant que U ≤ 90\nN ← N + 1\nU ← U + 15\nFin Tant que',
        },
        {
          kind: 'property',
          title: 'La condition',
          text: 'C’est le contraire de l’objectif.',
          formula: 'objectif : U > 90\ncondition : U ≤ 90',
        },
        {
          kind: 'property',
          title: 'À la fin',
          text: 'N compte les passages : c’est le premier rang qui convient.',
          formula: 'année = année du rang 0 + N',
        },
      ],
    },
  ),
  moteur.exempleGuide(
    {
      screenId: 'B1-07-A4-04-EXEMPLE',
      titre: 'Exemple guidé : dérouler la boucle du Mans',
      dureeMinutes: 5,
      concepts: ['algorithme-de-seuil', 'suite-geometrique'],
    },
    {
      id: 'b1-07-a4-exemple-locations',
      enonce: `La boutique du Mans loue 500 jeux en 2026, puis 15 % de plus chaque année. Que contient N à la fin ? N ← 0 ; U ← 500. Tant que U ≤ 800 : N ← N + 1 ; U ← U × 1,15. Fin Tant que. N ← N + 2026. ${DONNEES_FICTIVES}`,
      etapes: [
        {
          id: 'objectif',
          intitule: 'L’objectif',
          raisonnement:
            'On continue tant que U ≤ 800 : on cherche donc quand les locations dépassent 800.',
          invite: 'Que cherche cette boucle ?',
        },
        {
          id: 'passages',
          intitule: 'Les passages',
          raisonnement:
            'N = 1, U = 575. N = 2, U = 661,25. N = 3, U ≈ 760,44. N = 4, U ≈ 874,50.',
          invite: 'Que valent N et U après chaque passage ?',
        },
        {
          id: 'arret',
          intitule: 'L’arrêt',
          raisonnement:
            '760,44 ≤ 800 : on refait un passage. 874,50 ≤ 800 est faux : la boucle s’arrête, N vaut 4.',
          invite: 'Quand la condition devient-elle fausse ?',
        },
        {
          id: 'annee',
          intitule: 'La dernière ligne',
          raisonnement:
            'N reçoit 4 + 2026 = 2030 : les locations dépassent 800 en 2030.',
          invite: 'Que contient N à la fin, et que veut dire ce nombre ?',
        },
      ],
    },
    'S’arrêter sur l’étape 2 : faire tenir le tableau N, U, condition au brouillon.',
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-07-A4-05-EXERCICE',
      titre: 'Exercice 3 — Commander avant la rupture',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 8,
      concepts: ['algorithme-de-seuil', 'suite-arithmetique'],
      notes: moteur.puces(
        'La suite descend : la condition se retourne, la règle ne change pas.',
        'Papier : exercice 3 du livret, avec un tableau N, S, condition.',
      ),
      proprietes: {
        intitule: 'Exercice 3 — Commander avant la rupture',
        consigne: [
          `La boutique de Nantes a 920 protège-cartes à la fin de la semaine 24, puis en vend 65 par semaine. On cherche la première semaine où le stock S passe sous 400. ${DONNEES_FICTIVES}`,
          'N ← 0',
          'S ← 920',
          'Tant que …',
          'N ← N + 1',
          'S ← …',
          'Fin Tant que',
          'N ← N + 24',
        ].join('\n'),
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b1-07-a4-condition',
            'algorithme-de-seuil',
            true,
            'Quelle condition écrire après « Tant que » ?',
            'S ≥ 400',
            [
              ['S < 400', CONDITION],
              ['S > 400', BORNE],
            ],
          ),
          moteur.vote(
            'b1-07-a4-ligne',
            'algorithme-de-seuil',
            true,
            'Quelle ligne écrire pour S ?',
            'S ← S − 65',
            [
              ['S ← S + 65', SENS],
              ['S ← S × (−65)', NATURE],
            ],
          ),
          moteur.numerique(
            'b1-07-a4-passages',
            'algorithme-de-seuil',
            'Que contient N à la fin ?',
            null,
            33,
            moteur.TOLERANCE_NULLE,
            '33',
            [
              [32, BORNE],
              [9, ANNEE],
            ],
          ),
          moteur.numerique(
            'b1-07-a4-stock',
            'algorithme-de-seuil',
            'Que contient S à la fin ?',
            'protège-cartes',
            335,
            moteur.TOLERANCE_NULLE,
            '335',
            [
              [400, BORNE],
              [270, RANG],
            ],
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: [
        'Revenir à la question 3 de la mission : « continue tant que ce n’est pas atteint ».',
      ],
    },
    [
      [
        'b1-07-a4-condition',
        'L’objectif est S < 400. On continue tant qu’il n’est pas atteint : S ≥ 400. À 400 pile, le stock n’est pas encore sous 400.',
      ],
      ['b1-07-a4-ligne', 'Chaque semaine, le stock perd 65 : S reçoit S − 65.'],
      [
        'b1-07-a4-passages',
        'Huit passages : 920 − 8 × 65 = 400, ce n’est pas encore sous 400, on continue. Neuf passages : 920 − 9 × 65 = 335, on s’arrête. La dernière ligne donne la semaine : 9 + 24 = 33.',
      ],
      [
        'b1-07-a4-stock',
        'S garde la valeur du dernier passage, la première sous 400.',
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-07-A4-06-CAS-NEUF',
      titre: 'Annale : les sanctions de la CNIL, Polynésie 2026',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 11,
      concepts: ['algorithme-de-seuil', 'suite-geometrique'],
      notes: moteur.puces(
        'Conditions d’examen : seul, en silence, calculatrice permise.',
        'Le sujet demande de recopier l’algorithme : faire écrire les lignes 4 et 5 sur la copie, la réponse à l’écran ensuite.',
        'Les 87 sanctions de 2024 sont réelles : CNIL, rapport annuel 2024, cité par le sujet. La hausse de 69 % par an est une hypothèse du sujet.',
        'Papier : annale du livret.',
      ),
      proprietes: {
        intitule: 'Annale : les sanctions de la CNIL, Polynésie 2026',
        consigne: ENONCE_DE_L_ANNALE,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-07-a4-annale-u2',
            'suite-geometrique',
            '1. « Calculer la valeur arrondie à l’unité de u₁, puis de u₂. » Saisir u₂.',
            'sanctions',
            248,
            moteur.A_L_UNITE,
            '248',
            [
              [147, RANG],
              [207, TAUX_ADDITIONNES],
            ],
          ),
          moteur.vote(
            'b1-07-a4-annale-nature',
            'suite-geometrique',
            true,
            '2. « Quelle est la nature de la suite (uₙ) ? Donner sa raison. »',
            'Géométrique de raison 1,69',
            [
              ['Géométrique de raison 0,69', TAUX],
              ['Arithmétique de raison 69', NATURE],
            ],
          ),
          moteur.vote(
            'b1-07-a4-annale-formule',
            'suite-geometrique',
            true,
            '3. « Pour tout entier naturel n, exprimer uₙ en fonction de n. »',
            'uₙ = 87 × 1,69ⁿ',
            [
              ['uₙ = 87 × 0,69ⁿ', TAUX],
              ['uₙ = 87 + 69 × n', NATURE],
            ],
          ),
          moteur.vote(
            'b1-07-a4-annale-ligne-4',
            'algorithme-de-seuil',
            true,
            '4. a. « Recopier et compléter sur votre copie les lignes 4 et 5 de l’algorithme ci-après afin qu’après son exécution, la variable N contienne l’année à partir de laquelle, selon ce modèle, le nombre de sanctions prononcées par la CNIL dépassera 5 000 pour la première fois. » Choisir la ligne 4.',
            'N ← N + 1',
            [
              ['N ← N + 2024', ANNEE],
              ['N ← N − 1', SENS],
            ],
          ),
          moteur.vote(
            'b1-07-a4-annale-ligne-5',
            'algorithme-de-seuil',
            true,
            'Même question 4. a. : choisir la ligne 5.',
            'U ← U × 1,69',
            [
              ['U ← U + 69', NATURE],
              ['U ← U × 0,69', TAUX],
            ],
          ),
          moteur.numerique(
            'b1-07-a4-annale-sortie',
            'algorithme-de-seuil',
            '4. b. « Déterminer la valeur contenue dans la variable N à la fin de l’exécution de l’algorithme précédent. »',
            null,
            2032,
            moteur.TOLERANCE_NULLE,
            '2032',
            [
              [2031, SEUIL],
              [8, ANNEE],
            ],
          ),
        ],
      },
    },
    {
      minutes: 3,
      notes: [
        'S’arrêter sur la question 4. b. : la dernière ligne de l’algorithme change un rang en année.',
        'Faire lire la phrase attendue : « selon ce modèle, le nombre de sanctions dépassera 5 000 en 2032 ».',
      ],
    },
    [
      [
        'b1-07-a4-annale-u2',
        'u₁ = 87 × 1,69 ≈ 147, puis u₂ = 87 × 1,69² ≈ 248.',
      ],
      [
        'b1-07-a4-annale-nature',
        'Augmenter de 69 %, c’est multiplier par 1 + 0,69 = 1,69.',
      ],
      [
        'b1-07-a4-annale-formule',
        'La suite part de u₀ : au rang n, on a multiplié n fois par 1,69.',
      ],
      [
        'b1-07-a4-annale-ligne-4',
        'N compte les passages : il augmente de 1. L’année de départ s’ajoute une seule fois, après la boucle.',
      ],
      [
        'b1-07-a4-annale-ligne-5',
        'U reçoit le terme suivant : le terme d’avant, multiplié par 1,69.',
      ],
      [
        'b1-07-a4-annale-sortie',
        'Rang 7 : 87 × 1,69⁷ ≈ 3 426, on continue. Rang 8 : 87 × 1,69⁸ ≈ 5 789, on s’arrête. N reçoit 8 + 2024 = 2032.',
      ],
    ],
  ),
];

const REMEDIATIONS: ContenuDeCours['remediations'] = {
  [SEUIL]: COURS_DU_SEUIL,
  [RANG]: COURS_DU_SEUIL,
  [ANNEE]: COURS_DU_SEUIL,
  [BORNE]: COURS_DU_SEUIL,
  [NATURE]: COURS_DU_SEUIL,
  [TAUX]: COURS_DU_SEUIL,
  [TAUX_ADDITIONNES]: COURS_DU_SEUIL,
  [SENS]: COURS_DU_SEUIL,
  [DERNIER_TERME]: COURS_DU_CUMUL,
  [NOMBRE_DE_TERMES]: COURS_DU_CUMUL,
  [NON_FIGEE]: COURS_DU_CUMUL,
  [CONDITION]: COURS_DE_LA_BOUCLE,
};

export const COURS_B1_07 = moteur.coursB1(
  [ACTE_1, ACTE_2, ACTE_3, ACTE_4, ACTE_5],
  REMEDIATIONS,
  [GRAVURE_DE_L_ACCROCHE],
  {
    slug: 'b1-07-seuils-cumuls-algorithmes',
    titre: 'Seuils, cumuls et algorithmes',
    gabarit: 'v4',
    concepts: [...CONCEPTS_DU_COURS],
  },
);
