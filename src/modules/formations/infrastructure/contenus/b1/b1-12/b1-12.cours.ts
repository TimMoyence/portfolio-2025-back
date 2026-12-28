import type { ConceptId } from '../../../../domain/cours/banque/concepts';
import type { ConfusionId } from '../../../../domain/cours/banque/confusions';
import type { ContenuDeCours } from '../../../../domain/cours/stockage/CoursStocke';
import * as moteur from '../../briques';
import { GRAVURE_DE_GALTON as GRAVURE_DE_L_ACCROCHE } from '../../gravures';

const CONCEPTS_DU_COURS = [
  'taux-evolution',
  'taux-moyen',
  'evolutions-successives',
  'suite-geometrique',
  'algorithme-de-seuil',
  'correlation',
  'ajustement-affine',
  'prevision',
] as const satisfies readonly ConceptId[];

const ECART = 'ecart-absolu-au-lieu-du-taux' satisfies ConfusionId;
const BASE_ARRIVEE = 'base-arrivee' satisfies ConfusionId;
const MOYENNE_DES_TAUX = 'taux-moyen-arithmetique' satisfies ConfusionId;
const TAUX_ADDITIONNES = 'taux-successifs-additionnes' satisfies ConfusionId;
const FACTEUR_CENT = 'taux-valeur-facteur-cent' satisfies ConfusionId;
const RANG_DECALE = 'rang-decale' satisfies ConfusionId;
const AJOUTER_OU_MULTIPLIER = 'nature-de-suite-confondue' satisfies ConfusionId;
const COEFFICIENT_OU_TAUX =
  'coefficient-confondu-avec-taux' satisfies ConfusionId;
const RANG_OU_ANNEE = 'rang-confondu-avec-annee' satisfies ConfusionId;
const ANNEE_POUR_RANG = 'rang-pris-pour-annee' satisfies ConfusionId;
const SEUIL = 'seuil-mal-arrondi' satisfies ConfusionId;
const PENTE_POUR_CORRELATION =
  'correlation-lue-comme-pente' satisfies ConfusionId;
const CORRELATION_AU_SIGNE = 'correlation-jugee-au-signe' satisfies ConfusionId;
const SERIES_INVERSEES = 'pente-ordonnee-inversees' satisfies ConfusionId;
const SANS_RESERVE = 'extrapolation-sans-reserve' satisfies ConfusionId;

const LECON_DES_EVOLUTIONS = 'B1-12-A3-01-LECON-EVOLUTIONS';
const LECON_DES_SUITES = 'B1-12-A3-02-LECON-SUITES';
const LECON_DE_L_AJUSTEMENT = 'B1-12-A3-03-LECON-AJUSTEMENT';
const LECON_DES_MODELES = 'B1-12-A3-04-LECON-MODELES';

const SUJET = 'B1-12-A1-03-SUJET';
const CITATIONS =
  'Dans les questions, les phrases entre guillemets sont celles du sujet ; le reste est ajouté par le cours.';

const DEUXIEME_MODELE = [
  'On suppose que le taux d’équipement en connexion internet des ménages augmente chaque année de 2,5 % à partir de 2016 après avoir constaté cette augmentation entre 2015 et 2016.',
  'On note uₙ le taux d’équipement en connexion internet des ménages pour l’année 2016 + n. Ainsi u₀ = 81,7.',
];

type Questionnaire = Extract<
  Parameters<typeof moteur.corrigeSurPlace>[0],
  { readonly brique: 'questionnaire' }
>;

function partie(
  socle: {
    readonly screenId: string;
    readonly titre: string;
    readonly dureeMinutes: number;
    readonly concepts: Questionnaire['concepts'];
    readonly notes: readonly string[];
  },
  enonce: readonly string[],
  questions: Questionnaire['proprietes']['questions'],
): Questionnaire {
  return {
    ...socle,
    diffusion: 'seance',
    brique: 'questionnaire',
    notes: moteur.puces(...socle.notes),
    proprietes: {
      intitule: socle.titre,
      renvoi: SUJET,
      consigne: [CITATIONS, ...enonce].join('\n'),
      regime: 'ouvert',
      ordre: 'fixe',
      questions,
    },
  };
}

const ACTE_1: moteur.Acte = [
  moteur.ecranV2(
    {
      screenId: 'B1-12-A1-01-ACCROCHE',
      titre: 'Épreuve blanche',
      diffusion: 'catalogue',
      dureeMinutes: 1,
      concepts: ['prevision'],
      notes: moteur.puces(
        'Écrire au tableau l’adresse et le code de séance.',
        '55 minutes d’épreuve, 15 minutes de pause, puis la correction.',
        'Raconter : en 1875, Francis Galton cherche une droite dans un nuage de points, comme en partie C.',
      ),
    },
    'hero',
    {
      title: 'Épreuve blanche',
      subtitle: 'Une vraie situation d’examen. La correction vient après.',
      bgImage: GRAVURE_DE_L_ACCROCHE.chemins[0],
      bgImageAlt:
        'Diagramme de corrélation de Francis Galton (1875) : la taille de pois de parents en abscisse, celle de leurs descendants en ordonnée, et la droite qui les relie',
    },
  ),
  {
    screenId: 'B1-12-A1-02-CONSIGNES',
    titre: 'Avant de commencer',
    diffusion: 'seance',
    brique: 'fp-pro',
    dureeMinutes: 4,
    concepts: ['prevision'],
    notes: moteur.puces(
      'Faire ouvrir le menu statistique de la calculatrice, pour la partie C.',
      'Papier : distribuer la page du sujet et les pages des parties A à D. Garder les leçons et la fiche mémo pour la fin.',
      'Passer en rythme libre : les leçons et la fiche mémo restent fermées jusqu’à la correction.',
      'Ne révéler aucune correction pendant l’épreuve.',
    ),
    proprietes: {
      metier: 'Candidat·e au BTS Comptabilité et gestion',
      situation: [
        'Quatre parties : A, B, C, puis D.',
        'Vous travaillez seul·e, en silence, avec votre calculatrice.',
        'A, B et C sont indépendantes : si une partie bloque, passez à la suivante.',
        'Écrivez toujours un essai.',
        'Vous verrez la correction à la fin.',
      ].join('\n'),
      geste: null,
      consequence: null,
    },
  },
  moteur.ecranV2(
    {
      screenId: SUJET,
      titre: 'Le sujet : la connexion internet des ménages',
      diffusion: 'seance',
      dureeMinutes: 1,
      concepts: ['prevision'],
      notes: '',
    },
    'table',
    {
      title: 'La connexion internet des ménages',
      subtitle:
        'BTS Comptabilité et gestion, Métropole, septembre 2020, deuxième exercice : énoncé officiel. Dans ce problème, on s’intéresse au taux d’équipement des ménages en connexion internet. Le tableau suivant, où xᵢ désigne le rang de l’année mesuré à partir de l’année 2010, donne le taux d’équipement en connexion internet yᵢ (en pourcentage) des ménages pour chaque année entre 2011 et 2016.',
      columns: ['Année', '2011', '2012', '2013', '2014', '2015', '2016'].map(
        (label) => ({ key: label, label }),
      ),
      rows: [
        ['Rang xᵢ', '1', '2', '3', '4', '5', '6'],
        [
          'Taux (en %) d’équipement en connexion internet yᵢ',
          '69,2',
          '73',
          '75,3',
          '77,9',
          '79,7',
          '81,7',
        ],
      ].map(([annee, ...valeurs]) => ({
        Année: annee,
        ...Object.fromEntries(
          valeurs.map((valeur, rang) => [String(2011 + rang), valeur]),
        ),
      })),
      note: 'Source : Insee. Les parties A, B et C de cet exercice sont indépendantes',
    },
  ),
];

const PARTIE_A = moteur.corrigeSurPlace(
  partie(
    {
      screenId: 'B1-12-A2-01-PARTIE-A',
      titre: 'Partie A : premier modèle',
      dureeMinutes: 11,
      concepts: ['taux-evolution', 'taux-moyen', 'evolutions-successives'],
      notes: ['Papier : partie A du sujet.'],
    },
    [],
    [
      moteur.numerique(
        'b1-12-a-global',
        'taux-evolution',
        '1. « Calculer le taux global d’évolution du taux d’équipement en connexion internet des ménages entre 2011 et 2016, exprimé en pourcentage et arrondi à 0,01 %. »',
        '%',
        18.06,
        moteur.DEUX_DECIMALES,
        '18,06',
        [
          [12.5, ECART],
          [15.3, BASE_ARRIVEE],
        ],
      ),
      moteur.numerique(
        'b1-12-a-moyen',
        'taux-moyen',
        '2. « Calculer le taux moyen annuel d’évolution du taux d’équipement en connexion internet des ménages entre 2011 et 2016, exprimé en pourcentage et arrondi à 0,01 %. »',
        '%',
        3.38,
        moteur.DEUX_DECIMALES,
        '3,38',
        [
          [3.61, MOYENNE_DES_TAUX],
          [2.81, RANG_DECALE, 'Combien de passages entre 2011 et 2016 ?'],
        ],
      ),
      moteur.numerique(
        'b1-12-a-2020',
        'evolutions-successives',
        '3. « En supposant que le taux d’équipement en connexion internet des ménages augmente annuellement de 3,4 % depuis 2016, quel devrait être ce taux d’équipement, exprimé en pourcentage et arrondi à 0,1 %, en 2020 ? »',
        '%',
        93.4,
        moteur.UNE_DECIMALE,
        '93,4',
        [
          [92.8, TAUX_ADDITIONNES],
          [96.6, RANG_DECALE, 'Combien de passages entre 2016 et 2020 ?'],
        ],
      ),
    ],
  ),
  {
    minutes: 4,
    notes: [
      'Question 2 : faire compter les flèches. Six années, mais cinq passages.',
      'Question 2 : la moyenne simple des cinq taux annuels donne aussi 3,38 %. Demander le calcul.',
    ],
  },
  [
    [
      'b1-12-a-global',
      '81,7 − 69,2 = 12,5, puis 12,5 ÷ 69,2 ≈ 0,1806, soit + 18,06 %.',
    ],
    [
      'b1-12-a-moyen',
      '81,7 ÷ 69,2 ≈ 1,1806. Cinq hausses : la racine cinquième vaut environ 1,0338, soit + 3,38 % par an.',
    ],
    [
      'b1-12-a-2020',
      'Quatre hausses : on multiplie 81,7 quatre fois par 1,034. Environ 93,39, soit 93,4 %.',
    ],
  ],
);

const PARTIE_B = moteur.corrigeSurPlace(
  partie(
    {
      screenId: 'B1-12-A2-02-PARTIE-B',
      titre: 'Partie B : deuxième modèle',
      dureeMinutes: 11,
      concepts: ['suite-geometrique'],
      notes: ['Papier : partie B du sujet, questions 1 à 4.'],
    },
    [...DEUXIEME_MODELE],
    [
      moteur.numerique(
        'b1-12-b-u1',
        'suite-geometrique',
        '1. « Calculer u₁ arrondi à 0,1 près. Interpréter ce résultat. » Saisir la valeur de u₁.',
        '%',
        83.7,
        moteur.UNE_DECIMALE,
        '83,7',
        [
          [84.2, AJOUTER_OU_MULTIPLIER],
          [
            102.1,
            FACTEUR_CENT,
            'Comment écrit-on 2,5 % en nombre décimal : 0,25 ou 0,025 ?',
          ],
        ],
      ),
      moteur.vote(
        'b1-12-b-sens-u1',
        'suite-geometrique',
        true,
        'Même question 1. : que représente u₁ ?',
        'Le taux d’équipement estimé pour 2017',
        [
          [
            'Le taux d’équipement estimé pour 2016',
            RANG_DECALE,
            'u₀ correspond à 2016. Que donne le rang suivant ?',
          ],
          [
            'La hausse entre 2016 et 2017',
            COEFFICIENT_OU_TAUX,
            'Qu’est-ce que u₁, le terme après u₀ ?',
          ],
        ],
      ),
      moteur.vote(
        'b1-12-b-nature',
        'suite-geometrique',
        true,
        '2. « Quelle est la nature de la suite (uₙ) ? Justifier la réponse et préciser sa raison. »',
        'Géométrique, de raison 1,025',
        [
          ['Arithmétique, de raison 2,5', AJOUTER_OU_MULTIPLIER],
          ['Géométrique, de raison 0,025', COEFFICIENT_OU_TAUX],
        ],
      ),
      moteur.vote(
        'b1-12-b-formule',
        'suite-geometrique',
        true,
        '3. « Donner, pour tout entier naturel n non nul, uₙ en fonction de n. »',
        'uₙ = 81,7 × 1,025ⁿ',
        [
          ['uₙ = 81,7 + 2,5n', AJOUTER_OU_MULTIPLIER],
          ['uₙ = 81,7 × 0,025ⁿ', COEFFICIENT_OU_TAUX],
        ],
      ),
      moteur.numerique(
        'b1-12-b-2020',
        'suite-geometrique',
        '4. « Déterminer le taux d’équipement en connexion internet des ménages en 2020, arrondi à 0,1 près. »',
        '%',
        90.2,
        moteur.UNE_DECIMALE,
        '90,2',
        [
          [89.9, TAUX_ADDITIONNES],
          [92.4, RANG_DECALE, 'Combien d’années séparent 2016 et 2020 ?'],
        ],
      ),
    ],
  ),
  {
    minutes: 4,
    notes: ['Question 3 : faire écrire u₁, u₂ et u₃ comme des produits.'],
  },
  [
    ['b1-12-b-u1', '81,7 × 1,025 = 83,7425, soit 83,7 %.'],
    ['b1-12-b-sens-u1', 'n = 1 donne 2016 + 1, donc 2017.'],
    ['b1-12-b-nature', 'On multiplie toujours par 1 + 0,025 = 1,025.'],
    ['b1-12-b-formule', 'On part de 81,7 et on multiplie n fois par 1,025.'],
    [
      'b1-12-b-2020',
      'n = 4 : on multiplie 81,7 quatre fois par 1,025. Environ 90,18, soit 90,2 %.',
    ],
  ],
);

const PARTIE_B_ALGORITHME = moteur.corrigeSurPlace(
  partie(
    {
      screenId: 'B1-12-A2-03-PARTIE-B-ALGORITHME',
      titre: 'Partie B : l’algorithme',
      dureeMinutes: 8,
      concepts: ['algorithme-de-seuil'],
      notes: ['Papier : partie B, question 5, avec un tableau pour N et U.'],
    },
    [
      ...DEUXIEME_MODELE,
      'On considère l’algorithme ci-dessous.',
      'N ← 2016',
      'U ← 81,7',
      'Tant que U < 92',
      'N ← N + 1',
      'U ← 1,025 × U',
      'Fin tant que',
    ],
    [
      moteur.numerique(
        'b1-12-b-sortie',
        'algorithme-de-seuil',
        '5. « Quelle est la valeur de N affichée à la sortie de cet algorithme ? Que représente cette valeur ? » Saisir la valeur de N.',
        null,
        2021,
        moteur.TOLERANCE_NULLE,
        '2021',
        [
          [
            2020,
            SEUIL,
            'À la sortie, U vaut 92 ou plus. Combien vaut U avec votre N ?',
          ],
          [5, RANG_OU_ANNEE],
        ],
      ),
      moteur.vote(
        'b1-12-b-sens-n',
        'algorithme-de-seuil',
        true,
        'Même question 5. : « Que représente cette valeur ? »',
        'La première année où le taux atteint 92 %',
        [
          ['Le nombre d’années écoulées depuis 2016', RANG_OU_ANNEE],
          [
            'La dernière année où le taux est sous 92 %',
            SEUIL,
            'La boucle continue tant que U est sous 92. Et quand elle s’arrête ?',
          ],
        ],
      ),
    ],
  ),
  {
    minutes: 4,
    notes: [
      'Question 5 : remplir le tableau ligne par ligne, avec une personne qui joue l’algorithme.',
    ],
  },
  [
    [
      'b1-12-b-sortie',
      'u₄ ≈ 90,2 : on continue. u₅ ≈ 92,4 : on s’arrête. 2016 + 5 = 2021.',
    ],
    [
      'b1-12-b-sens-n',
      'N part de 2016 : c’est une année. La boucle s’arrête dès que U atteint 92.',
    ],
  ],
);

const PARTIE_C = moteur.corrigeSurPlace(
  partie(
    {
      screenId: 'B1-12-A2-04-PARTIE-C',
      titre: 'Partie C : troisième modèle',
      dureeMinutes: 10,
      concepts: ['correlation', 'ajustement-affine'],
      notes: ['Papier : partie C du sujet, questions 1 et 2.'],
    },
    ['À partir des données du tableau fourni au début de l’énoncé :'],
    [
      moteur.numerique(
        'b1-12-c-correlation',
        'correlation',
        '1. « Donner, sans justifier, le coefficient de corrélation linéaire r de la série statistique (xᵢ ; yᵢ). Arrondir à 0,001 près. Expliquer pourquoi le résultat obtenu permet d’envisager un ajustement affine. » Saisir la valeur de r.',
        null,
        0.992,
        moteur.TROIS_DECIMALES,
        '0,992',
        [
          [2.434, PENTE_POUR_CORRELATION],
          [
            67.613,
            PENTE_POUR_CORRELATION,
            'Ce nombre vient de l’équation de la droite. Quelle ligne donne r ?',
          ],
        ],
      ),
      moteur.vote(
        'b1-12-c-ajustement',
        'correlation',
        true,
        'Même question 1. : pourquoi peut-on envisager un ajustement affine ?',
        'Les points sont presque alignés',
        [
          [
            'Les taux augmentent chaque année',
            CORRELATION_AU_SIGNE,
            'Une courbe peut monter sans être droite. Que dit r sur l’alignement ?',
          ],
          [
            'r n’est pas égal à 0',
            CORRELATION_AU_SIGNE,
            'Avec r = 0,2, les points seraient-ils près d’une droite ?',
          ],
        ],
      ),
      moteur.numerique(
        'b1-12-c-a',
        'ajustement-affine',
        '2. « Donner, sans justifier, l’équation de la droite de régression de y en x par la méthode des moindres carrés sous la forme y = ax + b, où a et b sont à arrondir à 0,01 près. » Saisir a.',
        null,
        2.43,
        moteur.DEUX_DECIMALES,
        '2,43',
        [
          [67.61, SERIES_INVERSEES],
          [0.4, SERIES_INVERSEES],
        ],
      ),
      moteur.numerique(
        'b1-12-c-b',
        'ajustement-affine',
        'Même question 2. : saisir b.',
        null,
        67.61,
        moteur.DEUX_DECIMALES,
        '67,61',
        [
          [2.43, SERIES_INVERSEES],
          [-27.27, SERIES_INVERSEES],
        ],
      ),
    ],
  ),
  {
    minutes: 5,
    notes: ['Échanger les deux listes : r ne change pas, la droite change.'],
  },
  [
    ['b1-12-c-correlation', 'La calculatrice donne r ≈ 0,992.'],
    ['b1-12-c-ajustement', 'r ≈ 0,992 est proche de 1.'],
    ['b1-12-c-a', 'Rangs en x, taux en y : a ≈ 2,434.'],
    ['b1-12-c-b', 'La calculatrice donne b ≈ 67,613.'],
  ],
);

const PARTIE_C_PREVISION = moteur.corrigeSurPlace(
  partie(
    {
      screenId: 'B1-12-A2-05-PARTIE-C-PREVISION',
      titre: 'Partie C : prévoir avec la droite',
      dureeMinutes: 9,
      concepts: ['prevision'],
      notes: ['Papier : partie C du sujet, question 3.'],
    },
    [],
    [
      moteur.numerique(
        'b1-12-c-2020',
        'prevision',
        '3. « On décide d’ajuster ce nuage de points par la droite D d’équation y = 2,4x + 67,6. » 3. a. « À l’aide de ce modèle, calculer une estimation du taux d’équipement en connexion internet des ménages en 2020. »',
        '%',
        91.6,
        moteur.UNE_DECIMALE,
        '91,6',
        [
          [77.2, ANNEE_POUR_RANG],
          [4915.6, ANNEE_POUR_RANG],
        ],
      ),
      moteur.numerique(
        'b1-12-c-annee',
        'prevision',
        '3. b. « Selon ce modèle, en quelle année, pour la première fois, le taux d’équipement en connexion internet des ménages dépassera-t-il 95 % ? »',
        null,
        2022,
        moteur.TOLERANCE_NULLE,
        '2022',
        [
          [
            2021,
            SEUIL,
            'Calculez le taux du modèle pour votre année : dépasse-t-il déjà 95 % ?',
          ],
          [12, RANG_OU_ANNEE],
        ],
      ),
    ],
  ),
  {
    minutes: 4,
    notes: [
      'Question 3. b. : calculer le taux des rangs 11 et 12, comparer à 95.',
    ],
  },
  [
    [
      'b1-12-c-2020',
      '2010 a le rang 0, donc 2020 a le rang 10 : 2,4 × 10 + 67,6 = 91,6.',
    ],
    [
      'b1-12-c-annee',
      '2,4x + 67,6 > 95 donne x > 11,42. Rang 12 : 2010 + 12 = 2022.',
    ],
  ],
);

const PARTIE_D = moteur.corrigeSurPlace(
  partie(
    {
      screenId: 'B1-12-A2-06-PARTIE-D',
      titre: 'Partie D : conclusion',
      dureeMinutes: 6,
      concepts: ['prevision'],
      notes: [
        'Ramasser les copies, puis pause de 15 minutes.',
        'Au retour, révéler les corrections depuis la partie A.',
        'Papier : partie D, trois lignes pour justifier.',
      ],
    },
    [
      'Rappel ajouté par le cours, modèles des parties précédentes : + 3,4 % par an depuis 2016 ; + 2,5 % par an depuis 2016 ; la droite y = 2,4x + 67,6, où x est le rang de l’année à partir de 2010.',
    ],
    [
      moteur.vote(
        'b1-12-d-conclusion',
        'prevision',
        true,
        '« Ces trois modèles peuvent-ils convenir ? Justifier la réponse. »',
        'Non, aucun à long terme',
        [
          ['Oui, tous les trois', SANS_RESERVE],
          ['Oui, mais seulement le troisième', SANS_RESERVE],
        ],
      ),
      moteur.numerique(
        'b1-12-d-2025',
        'prevision',
        'Question ajoutée par le cours : avec la droite de la partie C, quel taux obtient-on pour 2025 ? Arrondir au dixième.',
        '%',
        103.6,
        moteur.UNE_DECIMALE,
        '103,6',
        [
          [
            89.2,
            ANNEE_POUR_RANG,
            'x est un rang compté depuis 2010. Quel est le rang de 2025 ?',
          ],
          [
            4927.6,
            ANNEE_POUR_RANG,
            'x est un rang compté depuis 2010. Quel est le rang de 2025 ?',
          ],
        ],
      ),
    ],
  ),
  {
    minutes: 3,
    notes: [
      'Faire lire deux justifications écrites, sans nommer leurs auteurs.',
    ],
  },
  [
    [
      'b1-12-d-conclusion',
      'Un taux d’équipement ne dépasse pas 100 %. Or le premier modèle dépasse 100 % en 2023, le deuxième en 2025, le troisième en 2024.',
    ],
    ['b1-12-d-2025', 'Rang 15 : 2,4 × 15 + 67,6 = 103,6.'],
  ],
);

function lecon(
  screenId: string,
  titre: string,
  concepts: Questionnaire['concepts'],
  dureeMinutes: number,
  note: string,
  blocks: readonly Readonly<Record<'kind' | 'title' | 'text', string>>[],
) {
  return moteur.ecranV2(
    {
      screenId,
      titre,
      diffusion: 'catalogue',
      dureeMinutes,
      concepts,
      notes: moteur.puces(note),
    },
    'lesson',
    { title: titre, blocks },
  );
}

const ACTE_3: moteur.Acte = [
  lecon(
    LECON_DES_EVOLUTIONS,
    'Leçon : les évolutions en pourcentage',
    ['taux-evolution', 'taux-moyen', 'evolutions-successives'],
    2,
    'Partir de la question la moins réussie de la partie A.',
    [
      {
        kind: 'method',
        title: 'Taux global',
        text: '(arrivée − départ) ÷ départ.',
      },
      {
        kind: 'method',
        title: 'Plusieurs hausses',
        text: 'On multiplie par le même coefficient à chaque passage. On n’additionne pas les taux.',
      },
      {
        kind: 'method',
        title: 'Taux moyen',
        text: 'La racine n-ième du coefficient global, moins 1. n est le nombre de passages.',
      },
    ],
  ),
  lecon(
    LECON_DES_SUITES,
    'Leçon : la suite et son algorithme',
    ['suite-geometrique', 'algorithme-de-seuil'],
    2,
    'Partir de la question la moins réussie de la partie B.',
    [
      {
        kind: 'definition',
        title: 'Ajouter ou multiplier',
        text: 'Ajouter le même nombre : arithmétique. Multiplier par le même nombre : géométrique.',
      },
      {
        kind: 'method',
        title: 'Une hausse de t %',
        text: '1 + t ÷ 100, pas t. Pour 4 %, on multiplie par 1,04.',
      },
      {
        kind: 'method',
        title: '« Tant que »',
        text: 'La boucle continue quand la condition est vraie. À la sortie, le seuil est atteint.',
      },
    ],
  ),
  lecon(
    LECON_DE_L_AJUSTEMENT,
    'Leçon : la droite et la corrélation',
    ['correlation', 'ajustement-affine'],
    1,
    'Partir de la question la moins réussie de la partie C.',
    [
      {
        kind: 'definition',
        title: 'Lire r',
        text: 'r proche de 1 ou de −1 : points bien alignés. Son signe donne le sens, pas de combien y augmente.',
      },
      {
        kind: 'method',
        title: 'La droite de y en x',
        text: 'Première liste : x. Seconde liste : y. a : de combien y augmente quand x augmente de 1. b : la valeur pour x = 0.',
      },
    ],
  ),
  lecon(
    LECON_DES_MODELES,
    'Leçon : prévoir avec un modèle',
    ['prevision'],
    1,
    'Demander un autre taux qui ne peut pas dépasser 100 %.',
    [
      {
        kind: 'method',
        title: 'Trouver le rang',
        text: 'x est un rang, pas une année : on compte depuis l’année de rang 0.',
      },
      {
        kind: 'method',
        title: 'Passer un seuil',
        text: 'On teste les entiers autour du résultat, on garde le premier qui convient.',
      },
      {
        kind: 'definition',
        title: 'Les limites',
        text: 'Un modèle vaut près des données. Loin d’elles, le résultat doit rester possible.',
      },
    ],
  ),
];

const ACTE_4: moteur.Acte = [
  {
    screenId: 'B1-12-A4-01-REVISIONS',
    titre: 'Votre plan de révision',
    diffusion: 'seance',
    brique: 'fp-pro',
    dureeMinutes: 8,
    concepts: ['prevision'],
    notes: moteur.puces(
      'Cinq minutes d’écriture, puis chacun lit son plan à son voisin.',
      'Papier : dernière page du livret.',
    ),
    proprietes: {
      metier: 'Candidat·e au BTS Comptabilité et gestion',
      situation: 'Relisez vos réponses. Que travailler avant l’examen ?',
      geste: null,
      consequence: null,
      questionsLibres: [
        {
          id: 'b1-12-a4-plan:erreur',
          question: 'Quelle erreur ne voulez-vous plus refaire ?',
          placeholder: 'J’ai…, il fallait…',
        },
        {
          id: 'b1-12-a4-plan:lecon',
          question: 'Quelle leçon allez-vous relire, et quel jour ?',
          placeholder: 'Je relis…',
        },
      ],
    },
  },
  moteur.ficheMemo(
    {
      screenId: 'B1-12-A4-02-FICHE-MEMO',
      titre: 'Fiche mémo : le jour de l’examen',
      concepts: [...CONCEPTS_DU_COURS],
    },
    [
      {
        title: 'Taux global',
        description: 'À quelle valeur compare-t-on ?',
        back: '(arrivée − départ) ÷ départ.',
      },
      {
        title: 'Taux moyen',
        description: 'Quelle racine prendre ?',
        back: 'La racine n-ième du coefficient global, moins 1. n est le nombre de passages.',
      },
      {
        title: 'Suite géométrique',
        description: 'Quelle est la raison d’une hausse de t % ?',
        back: '1 + t ÷ 100. Pour n hausses : uₙ = u₀ × qⁿ.',
      },
      {
        title: '« Tant que »',
        description: 'Quand la boucle s’arrête-t-elle ?',
        back: 'Dès que la condition devient fausse. À la sortie, le seuil est atteint.',
      },
      {
        title: 'Corrélation',
        description: 'Quand la droite convient-elle ?',
        back: 'Quand les points sont bien alignés : r proche de 1 ou de −1.',
      },
      {
        title: 'Rang et année',
        description: 'Que met-on à la place de x ?',
        back: 'Le rang, compté depuis l’année de rang 0. Puis on revient à l’année.',
      },
      {
        title: 'Limites d’un modèle',
        description: 'Que vérifier avant de conclure ?',
        back: 'Le résultat est-il possible ? Un modèle vaut près des données.',
      },
    ],
  ),
];

const REMEDIATIONS: ContenuDeCours['remediations'] = {
  [ECART]: LECON_DES_EVOLUTIONS,
  [BASE_ARRIVEE]: LECON_DES_EVOLUTIONS,
  [MOYENNE_DES_TAUX]: LECON_DES_EVOLUTIONS,
  [TAUX_ADDITIONNES]: LECON_DES_EVOLUTIONS,
  [FACTEUR_CENT]: LECON_DES_SUITES,
  [AJOUTER_OU_MULTIPLIER]: LECON_DES_SUITES,
  [COEFFICIENT_OU_TAUX]: LECON_DES_SUITES,
  [RANG_OU_ANNEE]: LECON_DES_MODELES,
  [PENTE_POUR_CORRELATION]: LECON_DE_L_AJUSTEMENT,
  [CORRELATION_AU_SIGNE]: LECON_DE_L_AJUSTEMENT,
  [SERIES_INVERSEES]: LECON_DE_L_AJUSTEMENT,
  [RANG_DECALE]: LECON_DES_EVOLUTIONS,
  [ANNEE_POUR_RANG]: LECON_DES_MODELES,
  [SEUIL]: LECON_DES_MODELES,
  [SANS_RESERVE]: LECON_DES_MODELES,
};

export const COURS_B1_12 = moteur.coursB1(
  [
    ACTE_1,
    [
      PARTIE_A,
      PARTIE_B,
      PARTIE_B_ALGORITHME,
      PARTIE_C,
      PARTIE_C_PREVISION,
      PARTIE_D,
    ],
    ACTE_3,
    ACTE_4,
  ],
  REMEDIATIONS,
  [GRAVURE_DE_L_ACCROCHE],
  {
    slug: 'b1-12-epreuve-blanche',
    titre: 'Épreuve blanche',
    gabarit: 'epreuve',
    concepts: [...CONCEPTS_DU_COURS],
  },
);
