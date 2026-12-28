import type { ContenuDeCours } from '../../../../domain/cours/stockage/CoursStocke';
import { annaleEnParties } from '../../exercices/annale';
import * as moteur from '../../briques';
import { GRAVURE_DU_PRETEUR } from '../../gravures';
import { DONNEES_FICTIVES } from '../b1-01/b1-01.donnees';
import { ACTE_5 } from './b1-09.acte-5';
import {
  ANNUITE_POUR_AMORTISSEMENT,
  CAPITAL_INITIAL,
  CONCEPTS_DU_COURS,
  DERNIER_TERME,
  FEUILLE_DU_TABLEAU,
  FORMULE_DE_L_AMORTISSEMENT,
  FORMULE_DES_INTERETS,
  FORMULE_DU_REPORT,
  FORMULE_DU_RESTE,
  MEME_TAUX,
  MONTANT_ET_TAUX,
  NOMBRE_DE_TERMES,
  NON_FIGEE,
  PERIODES,
  SENS,
  TAUX,
  TOTAL_REMBOURSE,
} from './b1-09.donnees';

const COURS_DE_L_ANNUITE = 'B1-09-A2-03-COURS';
const COURS_DU_TABLEAU = 'B1-09-A3-03-COURS';
const COURS_DU_COUT = 'B1-09-A4-03-COURS';
const SOURCE_DES_EXEMPLES = 'Données fictives.';

const DECOUPE_DE_L_ANNALE = {
  sujet: {
    sousTitre:
      'BTS Comptabilité et gestion, Métropole, 9 mai 2017, exercice 2, partie A : énoncé officiel. Dans les questions, les phrases entre guillemets sont celles du sujet ; le reste est ajouté par le cours. L’entreprise SAVOL, spécialisée dans la fabrication de drones, souhaite ouvrir une nouvelle chaîne de production afin de commercialiser un nouveau produit. Pour financer cet investissement, elle décide d’emprunter 120 000 € auprès d’un établissement financier. L’emprunt, au taux annuel de 3 %, sera remboursé en 5 annuités constantes.',
    colonnes: [
      'Ligne',
      'A Année',
      'B Capital restant dû en début d’année',
      'C Intérêts de l’année',
      'D Amortissement du capital',
      'E Annuité constante',
      'F Capital restant dû en fin d’année',
    ],
    lignes: [
      [
        '4',
        'Année 1',
        '120 000,00',
        '3 600,00',
        '22 900,00',
        '26 500,00',
        '97 100,00',
      ],
      [
        '5',
        'Année 2',
        '97 100,00',
        '2 913,00',
        '23 587,00',
        '26 500,00',
        '73 513,00',
      ],
      [
        '6',
        'Année 3',
        '73 513,00',
        '2 205,39',
        '24 294,61',
        '26 500,00',
        '49 218,40',
      ],
      [
        '7',
        'Année 4',
        '49 218,40',
        '1 476,55',
        '25 023,45',
        '26 500,00',
        '24 194,94',
      ],
      ['8', 'Année 5', '…', '…', '…', '…', '…'],
    ],
    note: 'Ligne 1 du tableur, omise ici : la cellule C1 contient le taux annuel, 3 %. L’entreprise établit un tableau d’amortissement en essayant une annuité de 26 500 €. Ce tableau, fourni sur le document réponse à rendre avec la copie, est dressé en calculant pour chaque année : • l’intérêt : capital en début d’année × taux d’intérêt • l’amortissement : annuité − intérêts • le capital en fin d’année : capital en début d’année − amortissement.',
  },
  parties: [
    { titre: 'les formules du tableau', questions: 3, minutes: 4 },
    { titre: 'la dernière ligne', questions: 4, minutes: 5 },
    { titre: 'la bonne annuité', questions: 2 },
  ],
  correction: [
    'Faire lire la phrase attendue : « le crédit coûte 11 015 € à SAVOL ».',
  ],
};

const ACTE_1: moteur.Acte = [
  moteur.ecranV2(
    {
      screenId: 'B1-09-A1-01-ACCROCHE',
      titre: 'Emprunter',
      diffusion: 'catalogue',
      dureeMinutes: 1,
      concepts: ['annuites', 'cout-du-credit'],
      notes: moteur.puces(
        'Écrire au tableau l’adresse et le code de séance.',
        'Deux pauses de 15 minutes : après les actes 2 et 3.',
        'Raconter : le tableau du cours sur les placements, vu du côté de l’emprunteur.',
      ),
    },
    'hero',
    {
      title: 'Emprunter',
      subtitle:
        'Combien rembourser chaque année ? Combien le crédit coûte-t-il en tout ?',
      bgImage: GRAVURE_DU_PRETEUR.chemins[0],
      bgImageAlt:
        'Tableau de 1514 : un prêteur pèse des pièces à côté de sa femme, qui tient un livre ouvert',
    },
  ),
  {
    screenId: 'B1-09-A1-02-MISSION',
    titre: 'Votre mission : lire l’offre de la banque',
    diffusion: 'seance',
    brique: 'fp-pro',
    dureeMinutes: 6,
    concepts: ['annuites', 'tableau-d-amortissement', 'cout-du-credit'],
    notes: moteur.puces(
      '1 min de lecture, 4 min d’écriture, 1 min de mise en commun.',
      'Question 1 : garder au tableau les 7 500 € de Théo, sans trancher.',
      'Papier : trois lignes d’écriture dans le livret.',
    ),
    proprietes: {
      metier:
        'Alternant·e assistant·e de gestion — Partie Libre (boutiques-bars à jeux, 40 salariés, Nantes)',
      situation: [
        'Inès Marchal, la gérante, veut refaire la boutique de Nantes : 30 000 € de travaux.',
        'La banque les prête à 5 % par an. Inès remboursera en 4 paiements égaux, un à la fin de chaque année.',
        'Théo calcule : « 30 000 ÷ 4, donc 7 500 € par an. »',
        DONNEES_FICTIVES,
      ].join('\n'),
      geste: null,
      consequence: null,
      questionsLibres: [
        {
          id: 'b1-09-a1-mission:annuite',
          question: 'Théo a-t-il oublié quelque chose ?',
          placeholder: 'Il a oublié…',
        },
        {
          id: 'b1-09-a1-mission:dette',
          question:
            'À chaque paiement, la dette baisse-t-elle de toute la somme payée ?',
          placeholder: 'La dette baisse de…',
        },
        {
          id: 'b1-09-a1-mission:cout',
          question: 'Comment savoir combien le crédit coûte vraiment ?',
          placeholder: 'Je calculerais…',
        },
      ],
    },
  },
];

const ACTE_2: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-09-A2-01-QUESTION',
      titre: 'Vote : rembourser en parts égales',
      dureeMinutes: 4,
      concepts: ['annuites'],
      notes: moteur.puces(
        '« Plus de 400 € » : 3 × 400 = 1 200 rend la somme prêtée, sans les intérêts.',
        '« Des intérêts et une part de la dette » : garder cette phrase au tableau.',
      ),
    },
    [
      moteur.vote(
        'b1-09-a2-vote-parts',
        'annuites',
        false,
        'On emprunte 1 200 €, avec intérêts, remboursés en 3 paiements annuels égaux. Que vaut chaque paiement ?',
        'Plus de 400 €',
        [
          ['Exactement 400 €', ANNUITE_POUR_AMORTISSEMENT],
          ['Moins de 400 €', SENS],
        ],
      ),
      moteur.vote(
        'b1-09-a2-vote-contenu',
        'annuites',
        false,
        'Que contient chaque paiement ?',
        'Des intérêts et une part de la dette',
        [
          ['Seulement une part de la dette', ANNUITE_POUR_AMORTISSEMENT],
          ['Seulement des intérêts', ANNUITE_POUR_AMORTISSEMENT],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-09-A2-02-GRAPHE-PAIEMENTS',
      titre: 'Ce que la banque prête contre quatre paiements',
      concepts: ['annuites'],
    },
    'chart',
    {
      title: 'Ce que la banque prête contre quatre paiements',
      caption: 'Quatre paiements de 1 464,10 €, à 10 % par an',
      kind: 'bars',
      unit: '€',
      labels: ['Dans 1 an', 'Dans 2 ans', 'Dans 3 ans', 'Dans 4 ans'],
      series: [
        {
          label: 'Paiement',
          values: [1464.1, 1464.1, 1464.1, 1464.1],
          tone: 'ink',
        },
        {
          label: 'Valeur aujourd’hui',
          values: [1331, 1210, 1100, 1000],
          tone: 'teal',
        },
      ],
      reading:
        'La somme des quatre valeurs actuelles fait la somme prêtée : 4 641 €.',
      source: SOURCE_DES_EXEMPLES,
      description:
        'Deux barres pour chacun des quatre paiements de 1 464,10 €. Leur valeur aujourd’hui baisse avec le temps : 1 331, 1 210, 1 100 et 1 000 €.',
    },
    'Question : « Pourquoi le dernier paiement vaut-il moins aujourd’hui ? » Il arrive plus tard.',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_DE_L_ANNUITE,
      titre: 'Cours : l’annuité constante',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['annuites'],
      notes: moteur.puces(
        'Formule donnée à l’examen : savoir quel nombre va à quelle lettre.',
        'Montrer la touche du signe moins de l’exposant.',
        'Chaque mois, on parle de mensualité : t est le taux mensuel, n le nombre de mois.',
      ),
    },
    'lesson',
    {
      title: 'L’annuité constante',
      blocks: [
        {
          kind: 'definition',
          title: 'Annuité constante',
          text: 'La même somme a, payée à la fin de chaque année, rembourse le capital C et les intérêts.',
          formula: 'a = C × t ÷ (1 − (1 + t)⁻ⁿ)',
        },
        {
          kind: 'method',
          title: 'Les lettres',
          text: 't : le taux ; n : le nombre d’annuités. Même période pour les deux.',
          formula: '(1 + t)⁻ⁿ = 1 ÷ (1 + t)ⁿ',
        },
        {
          kind: 'property',
          title: 'Contrôler',
          text: 'À cause des intérêts, a dépasse C ÷ n.',
        },
      ],
    },
  ),
  moteur.exempleGuide(
    {
      screenId: 'B1-09-A2-04-EXEMPLE',
      titre: 'Exemple guidé : le camion de Tours',
      dureeMinutes: 4,
      concepts: ['annuites'],
    },
    {
      id: 'b1-09-a2-exemple-camion',
      enonce: `La boutique de Tours emprunte 10 000 € à 4 % par an, en 3 annuités constantes. Que vaut une annuité ? ${DONNEES_FICTIVES}`,
      etapes: [
        {
          id: 'lettres',
          intitule: 'Les lettres',
          raisonnement: 'C = 10 000, t = 0,04 et n = 3.',
          invite: 'Que valent C, t et n ?',
        },
        {
          id: 'parenthese',
          intitule: 'La parenthèse',
          raisonnement: '1 − 1,04⁻³ ≈ 0,111004.',
          invite: 'Que vaut 1 − (1 + t)⁻ⁿ ?',
        },
        {
          id: 'annuite',
          intitule: 'L’annuité',
          raisonnement:
            '10 000 × 0,04 = 400, puis 400 ÷ (1 − 1,04⁻³) ≈ 3 603,49 €.',
          invite: 'Que vaut a ?',
        },
        {
          id: 'controle',
          intitule: 'Le contrôle',
          raisonnement:
            '10 000 ÷ 3 ≈ 3 333,33 : l’annuité dépasse cette part, c’est possible.',
          invite: 'Le résultat est-il possible ?',
        },
      ],
    },
    'S’arrêter sur l’étape 3 : garder la parenthèse entière, sans l’arrondir.',
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-09-A2-05-EXERCICE',
      titre: 'Exercice 1 — Les travaux de Nantes',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 8,
      concepts: ['annuites'],
      notes: moteur.puces(
        'Faire écrire C, t et n avant tout calcul.',
        'Papier : exercice 1 du livret.',
      ),
      proprietes: {
        intitule: 'Exercice 1 — Les travaux de Nantes',
        consigne: `Inès emprunte 30 000 € à 5 % par an, par annuités constantes. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b1-09-a2-calcul',
            'annuites',
            true,
            'Quel calcul donne l’annuité, pour 4 annuités ?',
            '30 000 × 0,05 ÷ (1 − 1,05⁻⁴)',
            [
              ['30 000 × 1,05 ÷ (1 − 1,05⁻⁴)', TAUX],
              ['30 000 × 0,05 ÷ (1 − 0,95⁴)', MEME_TAUX],
            ],
          ),
          moteur.numerique(
            'b1-09-a2-quatre',
            'annuites',
            'Que vaut l’annuité, pour 4 annuités ? Arrondir au centime.',
            '€',
            8460.35,
            moteur.DEUX_DECIMALES,
            '8 460,35',
            [
              [7500, ANNUITE_POUR_AMORTISSEMENT],
              [8086.53, MEME_TAUX],
            ],
          ),
          moteur.numerique(
            'b1-09-a2-six',
            'annuites',
            'Que vaudrait l’annuité, pour 6 annuités ? Arrondir au centime.',
            '€',
            5910.52,
            moteur.DEUX_DECIMALES,
            '5 910,52',
            [
              [5000, ANNUITE_POUR_AMORTISSEMENT],
              [5662.34, MEME_TAUX],
            ],
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: [
        'Revenir à la mission : 8 460,35 €, pas 7 500 €. Théo oublie les intérêts.',
      ],
    },
    [
      ['b1-09-a2-calcul', 'C = 30 000, t = 0,05 et n = 4.'],
      [
        'b1-09-a2-quatre',
        '30 000 × 0,05 = 1 500, puis 1 500 ÷ (1 − 1,05⁻⁴) ≈ 8 460,35.',
      ],
      ['b1-09-a2-six', '1 500 ÷ (1 − 1,05⁻⁶) ≈ 5 910,52.'],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-09-A2-06-CAS-NEUF',
      titre: 'Cas neuf : payer chaque mois',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 6,
      concepts: ['annuites', 'tableur'],
      notes: moteur.puces(
        'Taux mensuel et nombre de mois vont ensemble.',
        'Papier : cas neuf 1 du livret.',
        'Transition : « Quelle part réduit la dette ? »',
      ),
      proprietes: {
        intitule: 'Cas neuf : payer chaque mois',
        consigne: `Un salarié emprunte 3 600 € à 0,5 % par mois, par mensualités constantes. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-09-a2-neuf-un-an',
            'annuites',
            'Mensualité, s’il rembourse en 1 an ? Arrondir au centime.',
            '€',
            309.84,
            moteur.DEUX_DECIMALES,
            '309,84',
            [
              [300, ANNUITE_POUR_AMORTISSEMENT],
              [3618, PERIODES],
            ],
          ),
          moteur.numerique(
            'b1-09-a2-neuf-deux-ans',
            'annuites',
            'Mensualité, s’il rembourse en 2 ans ? Arrondir au centime.',
            '€',
            159.55,
            moteur.DEUX_DECIMALES,
            '159,55',
            [
              [150, ANNUITE_POUR_AMORTISSEMENT],
              [1813.51, PERIODES],
            ],
          ),
          moteur.vote(
            'b1-09-a2-neuf-formule',
            'tableur',
            true,
            'Capital en B1, taux mensuel en B2, nombre de mois en B3. Quelle formule donne la mensualité ?',
            '=B1*B2/(1-(1+B2)^(-B3))',
            [
              ['=B1/B3', ANNUITE_POUR_AMORTISSEMENT],
              ['=B1*(1+B2)/(1-(1+B2)^(-B3))', TAUX],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b1-09-a2-neuf-un-an',
        '3 600 × 0,005 = 18, puis 18 ÷ (1 − 1,005⁻¹²) ≈ 309,84.',
      ],
      ['b1-09-a2-neuf-deux-ans', 'n = 24 mois : 18 ÷ (1 − 1,005⁻²⁴) ≈ 159,55.'],
      [
        'b1-09-a2-neuf-formule',
        'La parenthèse du bas entoure tout ce qui suit la division.',
      ],
    ],
  ),
];

const ACTE_3: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-09-A3-01-QUESTION',
      titre: 'Vote : la dette baisse de combien ?',
      dureeMinutes: 4,
      concepts: ['tableau-d-amortissement'],
      notes: moteur.puces(
        '« 350 € » : 450 € payés, dont 100 € d’intérêts.',
        '« 170 € » : 10 % des 1 700 € encore dus.',
      ),
    },
    [
      moteur.vote(
        'b1-09-a3-vote-baisse',
        'tableau-d-amortissement',
        false,
        'On doit 1 000 €, à 10 % par an. À la fin de l’année, on paie 450 €. De combien la dette baisse-t-elle ?',
        '350 €',
        [
          ['450 €', ANNUITE_POUR_AMORTISSEMENT],
          ['100 €', ANNUITE_POUR_AMORTISSEMENT],
        ],
      ),
      moteur.vote(
        'b1-09-a3-vote-interets',
        'tableau-d-amortissement',
        false,
        '2 000 € empruntés à 10 % par an, annuité de 500 €. On ne doit plus que 1 700 €. Quels intérêts l’année suivante ?',
        '170 €',
        [
          ['200 €', CAPITAL_INITIAL],
          ['50 €', ANNUITE_POUR_AMORTISSEMENT],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-09-A3-02-GRAPHE-PARTS',
      titre: 'La même annuité, deux parts qui changent',
      concepts: ['tableau-d-amortissement'],
    },
    'chart',
    {
      title: 'La même annuité, deux parts qui changent',
      caption: '4 641 € empruntés à 10 % par an, 4 annuités de 1 464,10 €',
      kind: 'stacked',
      unit: '€',
      labels: ['Année 1', 'Année 2', 'Année 3', 'Année 4'],
      series: [
        {
          label: 'Dette remboursée',
          values: [1000, 1100, 1210, 1331],
          tone: 'teal',
        },
        {
          label: 'Intérêts',
          values: [464.1, 364.1, 254.1, 133.1],
          tone: 'ink',
        },
      ],
      reading:
        'La dette baisse, donc les intérêts aussi : une plus grande part rembourse la dette.',
      source: SOURCE_DES_EXEMPLES,
      description:
        'Quatre barres de même hauteur, 1 464,10 €. La part d’intérêts baisse : 464,10, 364,10, 254,10 et 133,10 €. La part de dette remboursée monte : 1 000, 1 100, 1 210 et 1 331 €.',
    },
    'Question : « Combien font les quatre parts vertes ? » 4 641 €, la somme empruntée.',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_DU_TABLEAU,
      titre: 'Cours : le tableau d’amortissement',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['tableau-d-amortissement'],
      notes: moteur.puces(
        'Lire une ligne : ce qu’on doit, les intérêts, ce qu’on rembourse, ce qu’on doit encore.',
        'Amortir une dette, c’est la rembourser ; rien à voir avec une machine.',
      ),
    },
    'lesson',
    {
      title: 'Le tableau d’amortissement',
      blocks: [
        {
          kind: 'definition',
          title: 'Les intérêts',
          text: 'Sur ce qu’on doit encore au début de l’année.',
          formula: 'intérêts = capital dû au début × t',
        },
        {
          kind: 'definition',
          title: 'L’amortissement',
          text: 'C’est la part de l’annuité qui réduit la dette.',
          formula: 'amortissement = annuité − intérêts',
        },
        {
          kind: 'property',
          title: 'La ligne suivante',
          text: 'Elle commence avec ce qui reste. À la fin : zéro, aux arrondis près.',
          formula: 'capital à la fin = capital au début − amortissement',
        },
      ],
    },
  ),
  moteur.exempleGuide(
    {
      screenId: 'B1-09-A3-04-EXEMPLE',
      titre: 'Exemple guidé : le vélo de Théo',
      dureeMinutes: 4,
      concepts: ['tableau-d-amortissement'],
    },
    {
      id: 'b1-09-a3-exemple-velo',
      enonce: `Théo emprunte 2 000 € à 10 % par an, en 2 annuités de 1 152,38 €. Que doit-il après chaque annuité ? ${DONNEES_FICTIVES}`,
      etapes: [
        {
          id: 'interets',
          intitule: 'Intérêts, année 1',
          raisonnement: '2 000 × 0,1 = 200 €.',
          invite: 'Quels sont les intérêts de l’année 1 ?',
        },
        {
          id: 'amortissement',
          intitule: 'Amortissement, année 1',
          raisonnement:
            '1 152,38 − 200 = 952,38 : il reste 2 000 − 952,38 = 1 047,62 €.',
          invite: 'De combien la dette baisse-t-elle ?',
        },
        {
          id: 'annee-deux',
          intitule: 'Année 2',
          raisonnement:
            '1 047,62 × 0,1 ≈ 104,76, puis 1 152,38 − 104,76 = 1 047,62.',
          invite: 'Que valent les deux parts de l’année 2 ?',
        },
        {
          id: 'solde',
          intitule: 'Le contrôle',
          raisonnement: '1 047,62 − 1 047,62 = 0 : la dette est soldée.',
          invite: 'Que reste-t-il à la fin ?',
        },
      ],
    },
    'S’arrêter sur l’étape 3 : les intérêts partent de 1 047,62 €, pas de 2 000 €.',
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-09-A3-05-EXERCICE',
      titre: FEUILLE_DU_TABLEAU.plan.intitule,
      diffusion: 'seance',
      brique: 'fp-sheet',
      dureeMinutes: 9,
      concepts: ['tableur', 'tableau-d-amortissement'],
      notes: moteur.puces(
        'Faire remplir la ligne 2 avant toute recopie.',
        'Erreurs à chercher : taux non figé ; intérêts toujours sur 18 000 € ; annuité retirée à la place de l’amortissement.',
        '=B2*0,04 est compté juste : demander ce qui se passe si le taux change.',
        'F5 affiche 0,00, au centime près : l’annuité est arrondie.',
        'Papier : formules écrites dans la grille.',
      ),
      proprietes: {
        modalite: 'solo',
        plan: FEUILLE_DU_TABLEAU.plan,
        questions: [
          moteur.questionDeFeuille(
            FEUILLE_DU_TABLEAU.plan,
            FEUILLE_DU_TABLEAU.attendus,
            'tableau-d-amortissement',
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: [
        'Revenir à la mission : sur 4 958,82 € payés, la dette ne baisse que de 4 238,82 €.',
      ],
    },
    [
      [
        'C2 à C5',
        `${FORMULE_DES_INTERETS}, recopiée vers le bas : le taux reste en H1 grâce aux $.`,
      ],
      [
        'D2 à D5',
        `${FORMULE_DE_L_AMORTISSEMENT}, recopiée vers le bas : annuité moins intérêts.`,
      ],
      [
        'F2 à F5',
        `${FORMULE_DU_RESTE}, recopiée vers le bas : on retire l’amortissement, pas l’annuité.`,
      ],
      [
        'B3 à B5',
        `${FORMULE_DU_REPORT}, recopiée vers le bas : une année commence avec ce qui reste.`,
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-09-A3-06-CAS-NEUF',
      titre: 'Cas neuf : une ligne au milieu du tableau',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 6,
      concepts: ['tableau-d-amortissement'],
      notes: moteur.puces(
        'Le capital de départ ne sert pas : il est donné exprès.',
        'Papier : cas neuf 2 du livret.',
        'Transition : « Que coûte tout le tableau ? »',
      ),
      proprietes: {
        intitule: 'Cas neuf : une ligne au milieu du tableau',
        consigne: `20 000 € empruntés à 4 % par an, annuité de 4 500 €. Au début de l’année 3, on doit encore 12 452 €. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-09-a3-neuf-interets',
            'tableau-d-amortissement',
            'Quels sont les intérêts de l’année 3 ?',
            '€',
            498.08,
            moteur.DEUX_DECIMALES,
            '498,08',
            [
              [800, CAPITAL_INITIAL],
              [180, ANNUITE_POUR_AMORTISSEMENT],
            ],
          ),
          moteur.numerique(
            'b1-09-a3-neuf-amortissement',
            'tableau-d-amortissement',
            'Quel est l’amortissement de l’année 3 ?',
            '€',
            4001.92,
            moteur.DEUX_DECIMALES,
            '4 001,92',
            [
              [4500, ANNUITE_POUR_AMORTISSEMENT],
              [3700, CAPITAL_INITIAL],
            ],
          ),
          moteur.numerique(
            'b1-09-a3-neuf-reste',
            'tableau-d-amortissement',
            'Combien doit-on encore à la fin de l’année 3 ?',
            '€',
            8450.08,
            moteur.DEUX_DECIMALES,
            '8 450,08',
            [
              [7952, ANNUITE_POUR_AMORTISSEMENT],
              [8752, CAPITAL_INITIAL],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      ['b1-09-a3-neuf-interets', '12 452 × 0,04 = 498,08.'],
      ['b1-09-a3-neuf-amortissement', '4 500 − 498,08 = 4 001,92.'],
      ['b1-09-a3-neuf-reste', '12 452 − 4 001,92 = 8 450,08.'],
    ],
  ),
];

const ACTE_4: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-09-A4-01-QUESTION',
      titre: 'Vote : que coûte un crédit ?',
      dureeMinutes: 4,
      concepts: ['cout-du-credit'],
      notes: moteur.puces(
        '« 160 € » : 5 × 232 = 1 160 €, dont 1 000 € reçus.',
        '« 180 € » : le prix du crédit, ce sont tous les intérêts.',
      ),
    },
    [
      moteur.vote(
        'b1-09-a4-vote-cout',
        'cout-du-credit',
        false,
        'On emprunte 1 000 €, on paie 5 annuités de 232 €. Combien coûte le crédit ?',
        '160 €',
        [
          ['1 160 €', TOTAL_REMBOURSE],
          ['32 €', DERNIER_TERME],
        ],
      ),
      moteur.vote(
        'b1-09-a4-vote-interets',
        'cout-du-credit',
        false,
        'Intérêts d’un autre crédit : 90 €, puis 60 €, puis 30 €. Combien coûte-t-il ?',
        '180 €',
        [
          ['30 €', DERNIER_TERME],
          ['150 €', NOMBRE_DE_TERMES],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-09-A4-02-GRAPHE-DUREES',
      titre: 'Plus c’est long, plus c’est cher',
      concepts: ['cout-du-credit'],
    },
    'chart',
    {
      title: 'Plus c’est long, plus c’est cher',
      caption:
        'Coût d’un crédit de 10 000 € à 5 % par an, annuités constantes, à l’euro',
      kind: 'bars',
      unit: '€',
      labels: ['5 ans', '10 ans', '15 ans', '20 ans'],
      series: [
        {
          label: 'Coût du crédit',
          values: [1549, 2950, 4451, 6049],
          tone: 'teal',
        },
      ],
      reading:
        'On doit de l’argent plus longtemps, on paie des intérêts plus longtemps.',
      source: SOURCE_DES_EXEMPLES,
      description:
        'Quatre barres de plus en plus hautes : le crédit coûte 1 549 € sur 5 ans, 2 950 € sur 10 ans, 4 451 € sur 15 ans et 6 049 € sur 20 ans.',
    },
    'Question : « Et l’annuité ? » Elle baisse : environ 2 310 € sur 5 ans, 802 € sur 20 ans.',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_DU_COUT,
      titre: 'Cours : le coût du crédit',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['cout-du-credit'],
      notes: moteur.puces(
        'Frais de dossier et assurance s’ajoutent dans la vraie vie.',
      ),
    },
    'lesson',
    {
      title: 'Le coût du crédit',
      blocks: [
        {
          kind: 'definition',
          title: 'Coût du crédit',
          text: 'Tout ce qu’on paie, moins ce qu’on a reçu.',
          formula: 'coût = n × a − C',
        },
        {
          kind: 'property',
          title: 'Avec le tableau',
          text: 'Le coût est aussi la somme des intérêts.',
        },
        {
          kind: 'property',
          title: 'Allonger la durée',
          text: 'À taux égal, l’annuité baisse et le coût augmente.',
        },
      ],
    },
  ),
  moteur.exempleGuide(
    {
      screenId: 'B1-09-A4-04-EXEMPLE',
      titre: 'Exemple guidé : la borne de Tours',
      dureeMinutes: 4,
      concepts: ['cout-du-credit'],
    },
    {
      id: 'b1-09-a4-exemple-borne',
      enonce: `8 000 € empruntés, 5 annuités de 1 847,80 €. Combien coûte le crédit ? ${DONNEES_FICTIVES}`,
      etapes: [
        {
          id: 'total',
          intitule: 'Le total payé',
          raisonnement: '5 × 1 847,80 = 9 239 €.',
          invite: 'Combien paie-t-elle en tout ?',
        },
        {
          id: 'capital',
          intitule: 'Le capital reçu',
          raisonnement:
            '8 000 € rendent la somme prêtée : ce n’est pas un coût.',
          invite: 'Quelle part rend la somme prêtée ?',
        },
        {
          id: 'cout',
          intitule: 'Le coût',
          raisonnement: '9 239 − 8 000 = 1 239 €.',
          invite: 'Combien le crédit coûte-t-il ?',
        },
      ],
    },
    'S’arrêter sur l’étape 2 : on l’oublie à l’examen.',
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-09-A4-05-EXERCICE',
      titre: 'Exercice 3 — Deux banques pour les travaux',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 6,
      concepts: ['cout-du-credit'],
      notes: moteur.puces(
        'Faire écrire « total payé » et « coût » sur deux lignes.',
        'Papier : exercice 3 du livret.',
      ),
      proprietes: {
        intitule: 'Exercice 3 — Deux banques pour les travaux',
        consigne: `Deux banques prêtent les 30 000 €. Banque A : 4 annuités de 8 600 €. Banque B : 6 annuités de 6 050 €. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-09-a4-cout-a',
            'cout-du-credit',
            'Combien le crédit de la banque A coûte-t-il ?',
            '€',
            4400,
            moteur.DEUX_DECIMALES,
            '4 400',
            [
              [34400, TOTAL_REMBOURSE],
              [1100, DERNIER_TERME],
            ],
          ),
          moteur.numerique(
            'b1-09-a4-cout-b',
            'cout-du-credit',
            'Combien le crédit de la banque B coûte-t-il ?',
            '€',
            6300,
            moteur.DEUX_DECIMALES,
            '6 300',
            [
              [36300, TOTAL_REMBOURSE],
              [1050, DERNIER_TERME],
            ],
          ),
          moteur.vote(
            'b1-09-a4-choix',
            'cout-du-credit',
            true,
            'Que se passe-t-il si Inès choisit la banque B plutôt que la A ?',
            'Elle paie moins chaque année et plus en tout',
            [
              ['Elle paie moins chaque année et moins en tout', DERNIER_TERME],
              ['Elle paie plus chaque année et moins en tout', SENS],
            ],
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: [
        'Revenir à la question 3 de la mission : ce qu’on rend, moins ce qu’on a reçu.',
      ],
    },
    [
      ['b1-09-a4-cout-a', '4 × 8 600 = 34 400, puis 34 400 − 30 000 = 4 400.'],
      ['b1-09-a4-cout-b', '6 × 6 050 = 36 300, puis 36 300 − 30 000 = 6 300.'],
      [
        'b1-09-a4-choix',
        '6 050 € par an au lieu de 8 600 €, mais 6 300 € de coût au lieu de 4 400 €.',
      ],
    ],
  ),
  ...annaleEnParties(
    moteur.corrigeSurPlace(
      {
        screenId: 'B1-09-A4-06-CAS-NEUF',
        titre: 'Annale : l’emprunt de SAVOL, Métropole 2017',
        diffusion: 'seance',
        brique: 'questionnaire',
        dureeMinutes: 12,
        concepts: ['annuites', 'tableau-d-amortissement', 'cout-du-credit'],
        notes: moteur.puces(
          'Conditions d’examen : seul, en silence, calculatrice permise.',
          'Question 5 : faire écrire la justification sur la copie.',
          'Le tableau du sujet a des écarts d’un centime : partir des nombres affichés.',
          'Papier : l’annale, avec le tableau à compléter.',
        ),
        proprietes: {
          intitule: 'Annale : l’emprunt de SAVOL, Métropole 2017',
          regime: 'focus',
          ordre: 'fixe',
          questions: [
            moteur.vote(
              'b1-09-a4-annale-interets',
              'tableur',
              true,
              '1. « Donner la formule saisie en cellule C4, puis recopiée vers le bas, pour calculer les intérêts de l’année. »',
              '=B4*$C$1',
              [
                ['=B4*C1', NON_FIGEE],
                ['=E4*$C$1', ANNUITE_POUR_AMORTISSEMENT],
              ],
            ),
            moteur.vote(
              'b1-09-a4-annale-amortissement',
              'tableur',
              true,
              '2. « Donner la formule saisie en cellule D4, puis recopiée vers le bas, pour calculer l’amortissement. »',
              '=E4-C4',
              [
                ['=E4', ANNUITE_POUR_AMORTISSEMENT],
                ['=E4-$C$1', MONTANT_ET_TAUX],
              ],
            ),
            moteur.vote(
              'b1-09-a4-annale-reste',
              'tableur',
              true,
              '3. « Donner la formule saisie en cellule F4, puis recopiée vers le bas, pour calculer le capital restant dû en fin d’année. »',
              '=B4-D4',
              [
                ['=B4-E4', ANNUITE_POUR_AMORTISSEMENT],
                ['=B4+D4', SENS],
              ],
            ),
            moteur.numerique(
              'b1-09-a4-annale-c8',
              'tableau-d-amortissement',
              '4. « Dans le tableau donné sur le document réponse à rendre avec la copie, compléter la dernière ligne correspondant à l’année 5. » Saisir les intérêts, en C8, au centime.',
              '€',
              725.85,
              moteur.DEUX_DECIMALES,
              '725,85',
              [
                [3600, CAPITAL_INITIAL],
                [795, ANNUITE_POUR_AMORTISSEMENT],
              ],
            ),
            moteur.numerique(
              'b1-09-a4-annale-d8',
              'tableau-d-amortissement',
              'Même question 4. : saisir l’amortissement, en D8, au centime.',
              '€',
              25774.15,
              moteur.DEUX_DECIMALES,
              '25 774,15',
              [
                [26500, ANNUITE_POUR_AMORTISSEMENT],
                [22900, CAPITAL_INITIAL],
              ],
            ),
            moteur.numerique(
              'b1-09-a4-annale-f8',
              'tableau-d-amortissement',
              'Même question 4. : saisir le capital restant dû en fin d’année, en F8, au centime.',
              '€',
              -1579.21,
              moteur.DEUX_DECIMALES,
              '−1 579,21',
              [
                [-2305.06, ANNUITE_POUR_AMORTISSEMENT],
                [1579.21, SENS],
              ],
            ),
            moteur.vote(
              'b1-09-a4-annale-essai',
              'annuites',
              true,
              '5. « D’après le tableau d’amortissement précédemment complété, l’annuité doit-elle être inférieure ou supérieure à 26 500 € ? Justifier la réponse. »',
              'Inférieure',
              [
                ['Supérieure', SENS],
                ['Égale à 26 500 €', SENS],
              ],
            ),
            moteur.numerique(
              'b1-09-a4-annale-annuite',
              'annuites',
              '6. « On rappelle la formule de calcul d’une annuité a constante : a = C × t ÷ (1 − (1 + t)⁻ⁿ) où C est le montant emprunté, t le taux annuel et n le nombre d’annuités. » a. « Calculer l’annuité constante, arrondie à l’euro, permettant de rembourser le capital de 120 000 € emprunté sur 5 ans. »',
              '€',
              26203,
              moteur.A_L_UNITE,
              '26 203',
              [
                [24000, ANNUITE_POUR_AMORTISSEMENT],
                [25484, MEME_TAUX],
              ],
            ),
            moteur.numerique(
              'b1-09-a4-annale-cout',
              'cout-du-credit',
              '6. b. « En déduire le coût total du crédit avec cette nouvelle annuité. »',
              '€',
              11015,
              moteur.TOLERANCE_NULLE,
              '11 015',
              [
                [131015, TOTAL_REMBOURSE],
                [2203, DERNIER_TERME],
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
          'b1-09-a4-annale-interets',
          'Capital du début × taux. Sans les $, la ligne suivante chercherait le taux en C2.',
        ],
        [
          'b1-09-a4-annale-amortissement',
          'L’annuité, moins les intérêts de la même ligne.',
        ],
        [
          'b1-09-a4-annale-reste',
          'Capital du début, moins la dette remboursée.',
        ],
        [
          'b1-09-a4-annale-c8',
          'B8 reprend F7, 24 194,94. Puis 24 194,94 × 0,03 ≈ 725,85.',
        ],
        ['b1-09-a4-annale-d8', '26 500 − 725,85 = 25 774,15.'],
        ['b1-09-a4-annale-f8', '24 194,94 − 25 774,15 = −1 579,21.'],
        [
          'b1-09-a4-annale-essai',
          'L’entreprise a payé 1 579,21 € de trop : l’annuité doit être plus petite.',
        ],
        [
          'b1-09-a4-annale-annuite',
          '120 000 × 0,03 = 3 600, puis 3 600 ÷ (1 − 1,03⁻⁵) ≈ 26 202,55, soit 26 203 €.',
        ],
        [
          'b1-09-a4-annale-cout',
          '5 × 26 203 = 131 015, puis 131 015 − 120 000 = 11 015.',
        ],
      ],
    ),
    DECOUPE_DE_L_ANNALE,
  ),
];

const REMEDIATIONS: ContenuDeCours['remediations'] = {
  [TAUX]: COURS_DE_L_ANNUITE,
  [MEME_TAUX]: COURS_DE_L_ANNUITE,
  [NOMBRE_DE_TERMES]: COURS_DU_COUT,
  [PERIODES]: COURS_DE_L_ANNUITE,
  [ANNUITE_POUR_AMORTISSEMENT]: COURS_DU_TABLEAU,
  [CAPITAL_INITIAL]: COURS_DU_TABLEAU,
  [MONTANT_ET_TAUX]: COURS_DU_TABLEAU,
  [SENS]: COURS_DU_TABLEAU,
  [NON_FIGEE]: COURS_DU_TABLEAU,
  [TOTAL_REMBOURSE]: COURS_DU_COUT,
  [DERNIER_TERME]: COURS_DU_COUT,
};

export const COURS_B1_09 = moteur.coursB1(
  [ACTE_1, ACTE_2, ACTE_3, ACTE_4, ACTE_5],
  REMEDIATIONS,
  [GRAVURE_DU_PRETEUR],
  {
    slug: 'b1-09-emprunter',
    titre: 'Emprunter',
    gabarit: 'v4',
    concepts: [...CONCEPTS_DU_COURS],
  },
);
