import type { ContenuDeCours } from '../../../../domain/cours/stockage/CoursStocke';
import { ACTE_5 } from './b2-08.acte-5';
import {
  ABSCISSE_POUR_EXTREMUM,
  AGE_DE_LA_MACHINE,
  ATTENDUS_DU_BALAYAGE,
  CALCUL_FORMEL_EN_0,
  CALCUL_FORMEL_EN_2,
  CONCEPTS_DU_COURS,
  COUT_MARGINAL_EN_3,
  COUT_MOYEN_MINIMAL,
  CROISSANCE_MAXIMALE,
  FORMULE_DU_BALAYAGE,
  LOGARITHME_EN_3,
  MAL_ENCADRE,
  MAUVAISE_MOITIE,
  MILIEU_DE_LA_DICHOTOMIE,
  MOYEN_POUR_MARGINAL,
  PLAN_DU_BALAYAGE,
  PRIX_D_EQUILIBRE,
  PRODUIT_EN_2,
  PRODUIT_TERME_A_TERME,
  QUOTIENT_EN_1,
  QUOTIENT_INVERSE,
  QUOTIENT_SANS_CARRE,
  RECETTE_MAXIMALE,
  RECETTE_SANS_PRIX,
  RENVOI_AU_DOSSIER,
  SANS_CHANGEMENT_DE_SIGNE,
  SANS_K,
  SANS_U_PRIME,
  SANS_VARIATIONS,
  SEUIL_PAR_DIVISION,
  SIGNE_DE_K,
  VALEUR_APPROCHEE,
  VALEUR_POUR_PENTE,
} from './b2-08.donnees';
import * as moteur from '../../briques';

const GRAVURE_DE_L_ACCROCHE = moteur.gravureDuDomainePublic({
  id: 'M9',
  chemin: '/assets/cours/gravures/v1/cournot-richesses-1838.jpg',
  pageSource:
    'https://commons.wikimedia.org/wiki/File:Recherches_sur_les_principes_math%C3%A9matiques_de_la_th%C3%A9orie_des_richesses,_1838.jpg',
  auteur:
    'Antoine-Augustin Cournot, Recherches sur les principes mathématiques de la théorie des richesses',
  date: '1838',
});

const IMAGES_DU_B2_08 = '/assets/cours/b2-08/v1';
const pourComprendre = moteur.pourComprendreDans(IMAGES_DU_B2_08);

const RAPPEL_DU_COURS_7 = 'B2-08-A1-05-RAPPEL-DERIVEE';
const COURS_DERIVER = 'B2-08-A2-04-COURS';
const COURS_COUTS = 'B2-08-A3-03-COURS';
const COURS_SOLUTIONS = 'B2-08-A4-03-COURS';

const ABSCISSES_DE_LA_FIGURE = [0, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10];
const figureDuProduit = (x: number): number => 8 * x * Math.exp(-0.5 * x);

const ACTE_1: moteur.Acte = [
  moteur.ecranV2(
    {
      screenId: 'B2-08-A1-01-ACCROCHE',
      titre:
        'Dérivées composées et fonctions économiques : coûts, marché, solutions',
      diffusion: 'catalogue',
      dureeMinutes: 1,
      concepts: ['derivees-composees', 'fonctions-economiques'],
      notes: moteur.puces(
        'Annoncer le chemin de chaque notion : on essaie, on comprend, on refait sur un cas neuf.',
        'Annoncer les deux pauses de 15 minutes, après l’acte 2 et après l’acte 3.',
      ),
    },
    'hero',
    {
      title:
        'Dérivées composées et fonctions économiques : coûts, marché, solutions',
      subtitle:
        'Combien coûte une voile de plus ? À quel prix vendre un sac ? Quand la lettre de l’atelier atteindra-t-elle son objectif ?',
      bgImage: GRAVURE_DE_L_ACCROCHE.chemins[0],
      bgImageAlt:
        'Page de titre des Recherches sur les principes mathématiques de la théorie des richesses d’Antoine-Augustin Cournot, publiées à Paris en 1838, le premier livre à écrire la demande comme une fonction du prix',
    },
  ),
  moteur.ecranV2(
    {
      screenId: RENVOI_AU_DOSSIER,
      titre: 'Le dossier de la voile Brise',
      diffusion: 'catalogue',
      dureeMinutes: 2,
      concepts: ['fonctions-economiques', 'resolution-approchee'],
      notes: moteur.puces('1 min de lecture silencieuse ; ne rien calculer.'),
    },
    'table',
    {
      title: 'Le dossier de la voile Brise',
      subtitle:
        'Ce que sait Hélène Garnier avant de lancer trois chantiers de l’atelier.',
      columns: [...moteur.COLONNES_DU_DOSSIER],
      rows: [
        {
          rubrique: 'La voile Brise',
          contenu:
            'Une voile d’initiation, cousue par dizaines. Le coût total dépend du nombre de dizaines produites dans le mois.',
        },
        {
          rubrique: 'Le sac Bordée',
          contenu:
            'Un sac en toile recyclée. Plus le prix monte, moins on en demande, et plus l’atelier accepte d’en coudre.',
        },
        {
          rubrique: 'La lettre de l’atelier',
          contenu:
            'Une lettre mensuelle. Les abonnés arrivent de plus en plus vite, puis de moins en moins vite : leur nombre ne dépassera pas 3 000.',
        },
      ],
      note: moteur.DONNEES_FICTIVES_DU_B2,
    },
  ),
  {
    screenId: 'B2-08-A1-03-MISSION',
    titre: 'Votre mission : coûts, prix et abonnés',
    diffusion: 'seance',
    brique: 'fp-pro',
    dureeMinutes: 4,
    concepts: ['derivees-composees', 'fonctions-economiques'],
    notes: moteur.puces(
      '3 min d’écriture individuelle, 1 min de mise en commun au pupitre.',
      'Question 1 : le coût d’une voile de plus n’est pas le coût moyen.',
      'Question 2 : le prix agit deux fois sur la recette, par le prix et par la quantité.',
      'Question 3 : laisser ouvert jusqu’à l’acte 4.',
      'Papier : trois lignes d’écriture dans le livret.',
    ),
    proprietes: {
      metier:
        'Assistant·e de gestion — Atelier Rivage (voilerie artisanale, 14 salariés, La Rochelle)',
      situation:
        'Lundi, 9 h. Hélène Garnier écrit : « Je voudrais savoir combien de voiles produire, à quel prix vendre le sac, et quand la lettre atteindra 2 500 abonnés. »',
      geste:
        'Sans calculatrice, répondez aux trois questions à partir du dossier.',
      consequence:
        'Produire au mauvais niveau renchérit chaque voile ; un prix mal fixé laisse la recette sur la table.',
      questionsLibres: [
        {
          id: 'b2-08-a1-mission:voile-de-plus',
          question:
            'Une voile de plus coûte-t-elle autant que le coût moyen d’une voile ? Pourquoi ?',
          placeholder: 'Oui / Non, parce que…',
        },
        {
          id: 'b2-08-a1-mission:prix',
          question:
            'Quand le prix du sac monte, la recette monte-t-elle forcément ?',
          placeholder: 'Oui / Non, parce que…',
        },
        {
          id: 'b2-08-a1-mission:abonnes',
          question:
            'Comment trouver le mois où la lettre atteint 2 500 abonnés sans tout recompter ?',
          placeholder: 'On pourrait…',
        },
      ],
    },
  },
  moteur.voteQuiOuvre(
    {
      screenId: 'B2-08-A1-04-VOTE-DERIVEE',
      titre: 'Vote : que reste-t-il du cours 7 ?',
      dureeMinutes: 4,
      concepts: ['fonction-derivee', 'optimisation'],
      notes: moteur.puces(
        'Correction de « −150e^(−0,5x) » : 300 × (−0,5), l’exposant reste.',
        'Correction de « Non » : il faut que f′ change de signe en 4.',
      ),
    },
    [
      moteur.vote(
        'b2-08-a1-vote-exponentielle',
        'fonction-derivee',
        false,
        'Quelle est la dérivée de 300e^(−0,5x) ?',
        '−150e^(−0,5x)',
        [
          ['300e^(−0,5x)', SANS_K],
          ['150e^(−0,5x)', SIGNE_DE_K],
        ],
      ),
      moteur.vote(
        'b2-08-a1-vote-extremum',
        'optimisation',
        false,
        'f′(4) = 0. La fonction f a-t-elle forcément un maximum ou un minimum en 4 ?',
        'Non',
        [
          ['Oui, dès que f′ s’annule', SANS_CHANGEMENT_DE_SIGNE],
          ['Oui, toujours un maximum', SANS_CHANGEMENT_DE_SIGNE],
        ],
      ),
    ],
  ),
  moteur.ecranV2(
    {
      screenId: RAPPEL_DU_COURS_7,
      titre: 'Ce que l’on reprend du cours 7',
      diffusion: 'catalogue',
      dureeMinutes: 2,
      concepts: [
        'fonction-derivee',
        'fonction-exponentielle',
        'variations-d-une-fonction',
        'optimisation',
      ],
      notes: moteur.puces('Question : « L’altitude du vélo, f(a) ou f′(a) ? »'),
    },
    'lesson',
    {
      title: 'Ce que l’on reprend du cours 7',
      blocks: [
        {
          kind: 'property',
          title: 'La pente',
          text: 'f(a) dit où l’on est ; f′(a) dit de combien on monte.',
        },
        {
          kind: 'property',
          title: 'L’exponentielle',
          text: 'On multiplie par k ; l’exposant reste. k garde son signe partout : dans la dérivée, au tableur, et quand on regroupe e^(ap) ÷ e^(bp) = e^((a − b)p).',
          formula: '(a e^(kx))′ = a k e^(kx)',
        },
        {
          kind: 'property',
          title: 'Le sommet',
          text: 'f′ s’annule en changeant de signe. Le x du sommet n’est pas sa hauteur f(x).',
        },
      ],
    },
  ),
];

const ACTE_2: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B2-08-A2-01-QUESTION',
      titre: 'Vote : dériver un produit, dériver e^u',
      dureeMinutes: 4,
      concepts: ['derivees-composees'],
      notes: moteur.puces(
        'Ne pas corriger tout de suite : les deux images et la page de cours répondent.',
      ),
    },
    [
      moteur.vote(
        'b2-08-a2-vote-produit',
        'derivees-composees',
        false,
        'À votre avis, quelle est la dérivée de x e^x ?',
        'e^x + x e^x',
        [
          ['1 × e^x', PRODUIT_TERME_A_TERME],
          ['x e^x, comme e^x', PRODUIT_TERME_A_TERME],
        ],
      ),
      moteur.vote(
        'b2-08-a2-vote-exp',
        'derivees-composees',
        false,
        'Et la dérivée de e^(x²) ?',
        '2x e^(x²)',
        [
          ['e^(x²)', SANS_U_PRIME],
          ['e^(2x)', SANS_U_PRIME],
        ],
      ),
    ],
  ),
  pourComprendre(
    {
      screenId: 'B2-08-A2-02-ENFANT-POTAGER',
      titre: 'Le potager qui s’agrandit',
      concepts: ['derivees-composees'],
    },
    {
      fichier: 'potager-qui-s-agrandit.webp',
      imageAlt:
        'Un potager rectangulaire vu de dessus. Une jardinière recule la clôture du côté long d’un pas, un jardinier celle du côté court. La surface gagnée est faite de deux bandes colorées, l’une verte le long du côté court, l’autre orange le long du côté long, et d’un minuscule coin gris.',
      regle:
        '(uv)′ = u′v + uv′ : une bande pour la longueur qui grandit, une pour la largeur. Pas u′ × v′, le petit coin.',
    },
    'Question : « Que gagne-t-on en surface, si seule la longueur grandit ? » Une bande : u′v.',
  ),
  pourComprendre(
    {
      screenId: 'B2-08-A2-03-ENFANT-ENGRENAGES',
      titre: 'Les deux engrenages',
      concepts: ['derivees-composees'],
    },
    {
      fichier: 'deux-engrenages.webp',
      imageAlt:
        'Une manivelle fait tourner une petite roue dentée marquée u, qui entraîne une grande roue dentée marquée e. Un petit drapeau sur chaque roue montre combien elle a tourné.',
      regle:
        '(e^u)′ = u′e^u. On dérive la grande roue, puis on multiplie par u′, la vitesse de la petite.',
    },
    'Question : « Si la petite roue ne tourne pas, que fait la grande ? » Rien : sans u′, pas de dérivée.',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_DERIVER,
      titre: 'Cours : dériver un produit, un quotient, e^u et ln u',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['derivees-composees', 'logarithme-neperien'],
      notes: moteur.puces(
        'Sur la courbe, faire dire où la dérivée s’annule : au sommet, là où les deux termes du produit se compensent.',
      ),
    },
    'lesson',
    {
      title: 'Dériver un produit, un quotient, e^u et ln u',
      blocks: [
        {
          kind: 'property',
          title: 'Produit et quotient',
          text: 'On écrit u, v, u′ et v′, puis on remplace.',
          formula: '(uv)′ = u′v + uv′ · (u/v)′ = (u′v − uv′)/v²',
        },
        {
          kind: 'property',
          title: 'e^u et ln u',
          text: 'On dérive l’extérieur, puis on multiplie par u′. ln u demande u > 0.',
          formula: '(e^u)′ = u′e^u · (ln u)′ = u′/u',
        },
        {
          kind: 'piege',
          title: 'À éviter',
          text: 'Multiplier les dérivées ; oublier u′ ou le carré ; croire un logiciel sans vérifier une valeur.',
        },
      ],
      figure: {
        formula: 'h(x) = 8x e^(−0,5x)',
        xLabel: 'x',
        yLabel: 'h(x)',
        xRange: [0, 10],
        yRange: [0, 10],
        points: ABSCISSES_DE_LA_FIGURE.map((x) => ({
          x,
          y: figureDuProduit(x),
        })),
        description:
          'La courbe d’un produit : x la fait monter, l’exponentielle la fait descendre. Au sommet, les deux effets se compensent.',
      },
    },
  ),
  moteur.corrigeEtapeParEtape(
    {
      screenId: 'B2-08-A2-05-EXEMPLE',
      titre: 'Exemple guidé : un produit avec une exponentielle',
      diffusion: 'seance',
      brique: 'fp-worked',
      dureeMinutes: 4,
      concepts: ['derivees-composees'],
      notes: '',
      proprietes: {
        modalite: 'solo',
        exemple: {
          id: 'b2-08-a2-exemple-produit',
          enonce: 'Dériver k(x) = (x² − 4)e^(0,5x), puis calculer k′(0).',
          etapes: [
            {
              id: 'quatre-lignes',
              intitule: 'Les quatre lignes',
              raisonnement:
                'u = x² − 4 ; v = e^(0,5x) ; u′ = 2x ; v′ = 0,5e^(0,5x).',
              invite: 'Écrivez u, v, u′ et v′.',
            },
            {
              id: 'formule',
              intitule: 'La formule du produit',
              raisonnement: 'k′(x) = 2x × e^(0,5x) + (x² − 4) × 0,5e^(0,5x).',
              invite: 'Remplacez dans u′v + uv′.',
            },
            {
              id: 'factoriser',
              intitule: 'Factoriser',
              raisonnement:
                'k′(x) = (0,5x² + 2x − 2)e^(0,5x) : l’exponentielle est positive, le signe de k′ est celui du trinôme.',
              invite: 'Mettez e^(0,5x) en facteur.',
            },
            {
              id: 'valeur',
              intitule: 'La pente en 0',
              raisonnement:
                'k′(0) = (0 + 0 − 2) × 1 = −2 : en 0, la courbe descend. k(0) = −4 est la valeur, pas la pente.',
              invite: 'Calculez k′(0). Ne pas confondre avec k(0).',
            },
          ],
        },
        etayage: 0,
      },
    },
    {
      minutes: 2,
      notes: ['S’arrêter sur l’étape 2 : deux termes ajoutés, jamais u′ × v′.'],
    },
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B2-08-A2-06-EXERCICE',
      titre: 'Exercice 1 — Produit, quotient, e^u et ln u',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 10,
      concepts: ['derivees-composees'],
      notes: moteur.puces(
        'Faire écrire u, v, u′, v′ pour chaque fonction avant la calculatrice.',
        'Papier : exercice 1 du livret.',
      ),
      proprietes: {
        intitule: 'Exercice 1 — Produit, quotient, e^u et ln u',
        consigne:
          'f(x) = (3x − 2)e^(0,5x) ; g(x) = (2x + 1)/(x + 3) ; h(x) = ln(x² + 5), pour x ≥ 0.',
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b2-08-a2-produit',
            'derivees-composees',
            true,
            'Quelle est la dérivée de f ?',
            'f′(x) = 3e^(0,5x) + (3x − 2) × 0,5e^(0,5x)',
            [
              ['f′(x) = 3 × 0,5e^(0,5x)', PRODUIT_TERME_A_TERME],
              ['f′(x) = 3e^(0,5x) + (3x − 2)e^(0,5x)', SANS_U_PRIME],
            ],
          ),
          moteur.numerique(
            'b2-08-a2-produit-valeur',
            'derivees-composees',
            'Combien vaut f′(2) ? Arrondir au centième.',
            null,
            PRODUIT_EN_2.solution,
            moteur.DEUX_DECIMALES,
            '13,59',
            PRODUIT_EN_2.pieges,
          ),
          moteur.vote(
            'b2-08-a2-quotient',
            'derivees-composees',
            true,
            'Quelle est la dérivée de g ?',
            'g′(x) = 5/(x + 3)²',
            [
              ['g′(x) = −5/(x + 3)²', QUOTIENT_INVERSE],
              ['g′(x) = 5/(x + 3)', QUOTIENT_SANS_CARRE],
            ],
          ),
          moteur.numerique(
            'b2-08-a2-quotient-valeur',
            'derivees-composees',
            'Combien vaut g′(1) ? Arrondir au centième.',
            null,
            QUOTIENT_EN_1.solution,
            moteur.DEUX_DECIMALES,
            '0,31',
            QUOTIENT_EN_1.pieges,
          ),
          moteur.numerique(
            'b2-08-a2-ln-valeur',
            'derivees-composees',
            'Combien vaut h′(3) ? Arrondir au centième.',
            null,
            LOGARITHME_EN_3.solution,
            moteur.DEUX_DECIMALES,
            '0,43',
            LOGARITHME_EN_3.pieges,
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b2-08-a2-produit',
        'u = 3x − 2, v = e^(0,5x), u′ = 3, v′ = 0,5e^(0,5x) : f′ = u′v + uv′ = (1,5x + 2)e^(0,5x). Le produit des dérivées oublie les deux bandes du potager.',
      ],
      [
        'b2-08-a2-produit-valeur',
        'f′(2) = (3 + 2)e¹ = 5e ≈ 13,59. u′v′ en 2 donne 1,5e ≈ 4,08 ; f(2) = 4e ≈ 10,87 est la valeur, pas la pente.',
      ],
      [
        'b2-08-a2-quotient',
        'u = 2x + 1, v = x + 3, u′ = 2, v′ = 1 : g′ = (2(x + 3) − (2x + 1))/(x + 3)² = 5/(x + 3)². Le numérateur commence par u′v ; le dénominateur est au carré.',
      ],
      [
        'b2-08-a2-quotient-valeur',
        'g′(1) = 5/16 ≈ 0,31. Le numérateur à l’envers donne −0,31 ; sans carré, 5/4 = 1,25 ; g(1) = 0,75 est la valeur.',
      ],
      [
        'b2-08-a2-ln-valeur',
        'u = x² + 5, u′ = 2x : h′(x) = 2x/(x² + 5), h′(3) = 6/14 ≈ 0,43. 1/(x² + 5) oublie u′ et donne 0,07 ; h(3) = ln 14 ≈ 2,64 est la valeur.',
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B2-08-A2-07-CAS-NEUF',
      titre: 'Cas neuf : peut-on croire le logiciel ?',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 8,
      concepts: ['derivees-composees', 'variations-d-une-fonction'],
      notes: moteur.puces(
        'Papier : cas neuf 1 du livret, la sortie du logiciel est imprimée.',
        'Pause de 15 minutes après la correction.',
      ),
      proprietes: {
        intitule: 'Cas neuf : peut-on croire le logiciel ?',
        consigne:
          'f(x) = (x² + 1)e^(−x), pour x de 0 à 8. Un logiciel de calcul formel affiche : f′(x) = −(x − 1)²e^(−x).',
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b2-08-a2-formel-en-0',
            'derivees-composees',
            'Sans le logiciel, dérivez le produit. Combien vaut f′(0) ?',
            null,
            CALCUL_FORMEL_EN_0.solution,
            moteur.TOLERANCE_NULLE,
            '−1',
            CALCUL_FORMEL_EN_0.pieges,
          ),
          moteur.vote(
            'b2-08-a2-calcul-formel',
            'variations-d-une-fonction',
            true,
            'La sortie du logiciel est juste. Que dit-elle du sens de f sur [0 ; 8] ?',
            'f est décroissante',
            [
              ['f a un maximum là où f′ s’annule', SANS_CHANGEMENT_DE_SIGNE],
              ['f a un minimum là où f′ s’annule', SANS_CHANGEMENT_DE_SIGNE],
            ],
          ),
          moteur.numerique(
            'b2-08-a2-calcul-formel-valeur',
            'derivees-composees',
            'Combien vaut f′(2) ? Arrondir au centième.',
            null,
            CALCUL_FORMEL_EN_2.solution,
            moteur.DEUX_DECIMALES,
            '−0,14',
            CALCUL_FORMEL_EN_2.pieges,
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b2-08-a2-formel-en-0',
        'u′v + uv′ en 0 : 2 × 0 × 1 + 1 × (−1) = −1. La formule du logiciel donne aussi −(0 − 1)²e⁰ = −1 : elle passe le contrôle. f(0) = 1 est la valeur.',
      ],
      [
        'b2-08-a2-calcul-formel',
        'Un carré est positif : f′(x) ≤ 0, nulle en 1 sans changer de signe. f décroît sur tout l’intervalle, sans extremum en 1.',
      ],
      [
        'b2-08-a2-calcul-formel-valeur',
        'f′(2) = −(2 − 1)²e^(−2) = −e^(−2) ≈ −0,14. f(2) = 5e^(−2) ≈ 0,68 est la valeur, pas la pente.',
      ],
    ],
  ),
];

const ACTE_3: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B2-08-A3-01-QUESTION',
      titre: 'Vote : que coûte une unité de plus ?',
      dureeMinutes: 4,
      concepts: ['fonctions-economiques'],
      notes: moteur.puces(
        'Correction de « 30 € » : l’écart entre les deux coûts totaux.',
      ),
    },
    [
      moteur.vote(
        'b2-08-a3-vote-unite',
        'fonctions-economiques',
        false,
        'Un atelier voisin coud 40 bâches pour 9 200 €, et 41 bâches pour 9 230 €. Que coûte la 41e bâche ?',
        '30 €',
        [
          ['Environ 225 €', MOYEN_POUR_MARGINAL],
          ['9 230 €', VALEUR_POUR_PENTE],
        ],
      ),
      moteur.vote(
        'b2-08-a3-vote-derivee',
        'fonctions-economiques',
        false,
        'C(q) est le coût total de q unités. Que mesure C′(q) ?',
        'Environ le coût d’une unité de plus, au niveau q',
        [
          ['Le coût total des q unités', VALEUR_POUR_PENTE],
          ['Le coût d’une unité en moyenne', MOYEN_POUR_MARGINAL],
        ],
      ),
    ],
  ),
  {
    screenId: 'B2-08-A3-02-GRAPHE-COUT-MOYEN',
    titre: 'Coût moyen et coût marginal se croisent',
    diffusion: 'catalogue',
    brique: 'fp-plot',
    dureeMinutes: 1,
    concepts: ['fonctions-economiques', 'optimisation'],
    notes: moteur.puces(
      'Faire dire pourquoi : tant qu’une unité de plus coûte moins que la moyenne, elle fait baisser la moyenne.',
    ),
    proprietes: {
      titre: 'Coût moyen CM(q) et coût marginal Cm(q)',
      source: 'Exemple de cours, données fictives.',
      abscisse: { libelle: 'Production q (unités)', min: 1, max: 25 },
      ordonnee: 'Coût par unité (€)',
      parametres: [],
      series: [
        {
          id: 'cout-moyen',
          libelle: 'Coût moyen CM(q) = C(q) ÷ q',
          trait: 'plein',
          calcul: '0.04*x^2-x+20+45/x',
        },
        {
          id: 'cout-marginal',
          libelle: 'Coût marginal Cm(q) ≈ C′(q)',
          trait: 'tirets',
          calcul: '0.12*x^2-2*x+20',
        },
      ],
      description:
        'Les deux courbes se croisent là où le coût moyen est le plus bas. Avant, une unité de plus coûte moins que la moyenne et la fait baisser ; après, elle coûte plus et la fait remonter.',
      descriptionPapier:
        'Lisez le point où les deux courbes se croisent : le coût moyen y est le plus bas. Avant, une unité de plus fait baisser la moyenne ; après, elle la fait remonter.',
    },
  },
  moteur.ecranV2(
    {
      screenId: COURS_COUTS,
      titre: 'Cours : les coûts et le marché',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['fonctions-economiques', 'resolution-par-logarithme'],
      notes: moteur.puces(
        'Revenir au graphique : le croisement est la propriété à retenir.',
      ),
    },
    'lesson',
    {
      title: 'Les coûts et le marché',
      blocks: [
        {
          kind: 'definition',
          title: 'Trois coûts',
          text: 'C(q) est le coût total. Le coût moyen est minimal là où il égale le coût marginal, celui d’une unité de plus.',
          formula: 'CM(q) = C(q) ÷ q · Cm(q) ≈ C′(q)',
        },
        {
          kind: 'definition',
          title: 'Le marché',
          text: 'La recette est le prix fois la quantité vendue. À l’équilibre, la demande égale l’offre : on regroupe les exponentielles, puis on passe par ln.',
          formula: 'R(p) = p × D(p) · D(p) = O(p)',
        },
      ],
    },
  ),
  moteur.corrigeEtapeParEtape(
    {
      screenId: 'B2-08-A3-04-EXEMPLE',
      titre: 'Exemple guidé : le minimum du coût moyen',
      diffusion: 'seance',
      brique: 'fp-worked',
      dureeMinutes: 4,
      concepts: ['fonctions-economiques', 'derivees-composees'],
      notes: '',
      proprietes: {
        modalite: 'solo',
        exemple: {
          id: 'b2-08-a3-exemple-couts',
          enonce:
            'C(q) = q³/12 − 1,5q² + 20q + 72 euros pour q unités, q de 1 à 24. Trouver la production qui rend le coût moyen minimal.',
          etapes: [
            {
              id: 'cout-moyen',
              intitule: 'Le coût moyen',
              raisonnement: 'CM(q) = C(q) ÷ q = q²/12 − 1,5q + 20 + 72/q.',
              invite: 'Écrivez CM(q).',
            },
            {
              id: 'derivee',
              intitule: 'Sa dérivée par le quotient',
              raisonnement:
                'CM′(q) = (q C′(q) − C(q))/q² = (q³/6 − 1,5q² − 72)/q².',
              invite: 'Dérivez CM avec la formule du quotient.',
            },
            {
              id: 'signe',
              intitule: 'Le signe',
              raisonnement:
                'En q = 12 : 288 − 216 − 72 = 0. En q = 6, le numérateur vaut −90 ; en q = 18, il vaut 414. CM′ passe de − à + en 12.',
              invite:
                'Où CM′ s’annule-t-elle, et avec quel changement de signe ?',
            },
            {
              id: 'conclusion',
              intitule: 'Conclure',
              raisonnement:
                'Le coût moyen est minimal pour 12 unités et vaut CM(12) = 20 € par unité, autant que C′(12).',
              invite: 'Donnez la production et le coût moyen minimal.',
            },
          ],
        },
        etayage: 0,
      },
    },
    {
      minutes: 2,
      notes: [
        'S’arrêter sur l’étape 3 : le minimum se justifie par le changement de signe.',
      ],
    },
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B2-08-A3-05-EXERCICE',
      titre: 'Exercice 2 — Les coûts de la voile Brise',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 8,
      concepts: ['fonctions-economiques', 'optimisation'],
      notes: moteur.puces(
        'Faire écrire C′(q) et CM(q) avant de calculer.',
        'Papier : exercice 2 du livret.',
      ),
      proprietes: {
        renvoi: RENVOI_AU_DOSSIER,
        intitule: 'Exercice 2 — Les coûts de la voile Brise',
        consigne:
          'Pour q dizaines de voiles Brise, q de 1 à 8, le coût total vaut C(q) = q³ − 6q² + 20q + 100 centaines d’euros. On admet que CM′(q) = (2q³ − 6q² − 100)/q².',
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b2-08-a3-cout-marginal',
            'fonctions-economiques',
            'Combien vaut le coût marginal Cm(3) = C′(3), en centaines d’euros par dizaine ?',
            null,
            COUT_MARGINAL_EN_3.solution,
            moteur.TOLERANCE_NULLE,
            '11',
            COUT_MARGINAL_EN_3.pieges,
          ),
          moteur.vote(
            'b2-08-a3-minimum-cout-moyen',
            'fonctions-economiques',
            true,
            'Pour quelle production le coût moyen est-il minimal ?',
            'q = 5 dizaines',
            [
              ['q = 2 dizaines', MOYEN_POUR_MARGINAL],
              ['q = 8 dizaines', SANS_CHANGEMENT_DE_SIGNE],
            ],
          ),
          moteur.numerique(
            'b2-08-a3-cout-moyen-minimal',
            'fonctions-economiques',
            'Combien vaut ce coût moyen minimal, en centaines d’euros par dizaine ?',
            null,
            COUT_MOYEN_MINIMAL.solution,
            moteur.TOLERANCE_NULLE,
            '35',
            COUT_MOYEN_MINIMAL.pieges,
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b2-08-a3-cout-marginal',
        'C′(q) = 3q² − 12q + 20, C′(3) = 27 − 36 + 20 = 11 : au niveau 3, une voile de plus coûte environ 110 €. C(3) ÷ 3 ≈ 44,33 est le coût moyen.',
      ],
      [
        'b2-08-a3-minimum-cout-moyen',
        '2q³ − 6q² − 100 vaut 0 en 5, il est négatif avant et positif après : CM descend puis remonte, minimum en 5. Le minimum du coût marginal, en 2, n’est pas celui du coût moyen.',
      ],
      [
        'b2-08-a3-cout-moyen-minimal',
        'CM(5) = C(5) ÷ 5 = 175 ÷ 5 = 35, et C′(5) = 75 − 60 + 20 = 35 : coût moyen et coût marginal se rejoignent. 5 est la production, pas le coût.',
      ],
    ],
  ),
  {
    screenId: 'B2-08-A3-06-GRAPHE-MARCHE',
    titre: 'L’offre et la demande se croisent',
    diffusion: 'catalogue',
    brique: 'fp-plot',
    dureeMinutes: 1,
    concepts: ['fonctions-economiques', 'resolution-par-logarithme'],
    notes: moteur.puces(
      'Écrire au tableau le passage par ln, ligne à ligne : 600 ÷ 150 = 4, et 0,03 − (−0,05) = 0,08.',
    ),
    proprietes: {
      titre: 'Demande D(p) et offre O(p)',
      source: 'Exemple de cours, données fictives.',
      abscisse: { libelle: 'Prix p (€)', min: 0, max: 48 },
      ordonnee: 'Quantité (articles)',
      parametres: [],
      series: [
        {
          id: 'demande',
          libelle: 'Demande D(p) = 600e^(−0,05p)',
          trait: 'plein',
          calcul: '600*EXP(-0.05*x)',
        },
        {
          id: 'offre',
          libelle: 'Offre O(p) = 150e^(0,03p)',
          trait: 'tirets',
          calcul: '150*EXP(0.03*x)',
        },
      ],
      description:
        'Les courbes se croisent au prix d’équilibre : 600e^(−0,05p) = 150e^(0,03p) donne e^(0,08p) = 4, donc p = ln 4 ÷ 0,08 ≈ 17,33 €. On y lit environ 252 articles, autant demandés qu’offerts.',
      descriptionPapier:
        'Lisez le croisement des deux courbes, le prix d’équilibre : e^(0,08p) = 4, donc p = ln 4 ÷ 0,08 ≈ 17,33 €, pour environ 252 articles demandés et offerts.',
    },
  },
  moteur.corrigeSurPlace(
    {
      screenId: 'B2-08-A3-07-CAS-NEUF',
      titre: 'Cas neuf : le prix du sac Bordée',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 8,
      concepts: ['fonctions-economiques', 'derivees-composees'],
      notes: moteur.puces(
        'Faire écrire l’équation d’équilibre et R(p) avant la calculatrice.',
        'Papier : cas neuf 2 du livret.',
        'Pause de 15 minutes après la correction.',
      ),
      proprietes: {
        renvoi: RENVOI_AU_DOSSIER,
        intitule: 'Cas neuf : le prix du sac Bordée',
        consigne:
          'Au prix de p euros, la demande du sac Bordée vaut D(p) = 900e^(−0,04p) sacs par mois et l’offre O(p) = 100e^(0,05p) sacs par mois.',
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b2-08-a3-prix-equilibre',
            'resolution-par-logarithme',
            'Quel est le prix d’équilibre, en euros ? Arrondir au centième.',
            '€',
            PRIX_D_EQUILIBRE.solution,
            moteur.DEUX_DECIMALES,
            '24,41 €',
            PRIX_D_EQUILIBRE.pieges,
          ),
          moteur.vote(
            'b2-08-a3-recette-derivee',
            'derivees-composees',
            true,
            'La recette vaut R(p) = 900p e^(−0,04p). Quelle est R′(p) ?',
            'R′(p) = 900e^(−0,04p)(1 − 0,04p)',
            [
              ['R′(p) = 900 × (−0,04)e^(−0,04p)', PRODUIT_TERME_A_TERME],
              ['R′(p) = 900e^(−0,04p)(1 + p)', SANS_U_PRIME],
            ],
          ),
          moteur.numerique(
            'b2-08-a3-recette-maximale',
            'fonctions-economiques',
            'Quelle est la recette mensuelle maximale, en euros ? Arrondir à l’euro.',
            '€',
            RECETTE_MAXIMALE.solution,
            moteur.A_L_UNITE,
            '8 277 €',
            RECETTE_MAXIMALE.pieges,
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b2-08-a3-prix-equilibre',
        '900e^(−0,04p) = 100e^(0,05p) ⇔ e^(0,09p) = 9 ⇔ p = ln 9 ÷ 0,09 ≈ 24,41 €. Ajouter −0,04 au lieu de le soustraire donne 0,01, et un prix de 219,72 €.',
      ],
      [
        'b2-08-a3-recette-derivee',
        'u = 900p, v = e^(−0,04p), u′ = 900, v′ = −0,04e^(−0,04p) : R′ = 900e^(−0,04p) − 36p e^(−0,04p) = 900e^(−0,04p)(1 − 0,04p). Le produit des dérivées oublie un terme.',
      ],
      [
        'b2-08-a3-recette-maximale',
        'R′ est du signe de 1 − 0,04p : positive avant 25, négative après. R(25) = 22 500e^(−1) ≈ 8 277 €. 25 € est le prix, pas la recette ; D(25) ≈ 331 sacs est la quantité.',
      ],
    ],
  ),
];

const ACTE_4: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B2-08-A4-01-QUESTION',
      titre: 'Vote : combien de solutions, et où ?',
      dureeMinutes: 4,
      concepts: ['resolution-approchee'],
      notes: '',
    },
    [
      moteur.vote(
        'b2-08-a4-vote-nombre',
        'resolution-approchee',
        false,
        'f est continue et strictement croissante sur [0 ; 10], f(0) = 2 et f(10) = 50. Combien de solutions a f(x) = 30 sur [0 ; 10] ?',
        'Exactement une',
        [
          ['On ne peut pas savoir sans la formule de f', SANS_VARIATIONS],
          ['Deux', SANS_VARIATIONS],
        ],
      ),
      moteur.vote(
        'b2-08-a4-vote-encadrement',
        'resolution-approchee',
        false,
        'f est continue et croissante, f(2) = 25 et f(3) = 34. Où est la solution de f(x) = 30 ?',
        'Entre 2 et 3',
        [
          ['En 3, la valeur la plus proche', MAL_ENCADRE],
          ['Après 3', MAL_ENCADRE],
        ],
      ),
    ],
  ),
  {
    screenId: 'B2-08-A4-02-GRAPHE-DROITE-K',
    titre: 'La droite y = k coupe la courbe',
    diffusion: 'catalogue',
    brique: 'fp-plot',
    dureeMinutes: 1,
    concepts: ['resolution-approchee', 'variations-d-une-fonction'],
    notes: moteur.puces(
      'Faire monter k et compter les points de rencontre, puis dire ce que donnerait k égal au sommet : une seule rencontre.',
      'Faire dire que le tableau de variation suffit à compter les solutions, sans tracer.',
    ),
    proprietes: {
      titre: 'g(x) = 20x e^(−0,1x) et la droite y = k',
      source: 'Exemple de cours.',
      abscisse: { libelle: 'x', min: 0, max: 48 },
      ordonnee: 'y',
      parametres: [
        { cle: 'k', libelle: 'Valeur k', min: 10, max: 80, pas: 5, defaut: 40 },
      ],
      series: [
        {
          id: 'courbe',
          libelle: 'g(x) = 20x e^(−0,1x)',
          trait: 'plein',
          calcul: '20*x*EXP(-0.1*x)',
        },
        { id: 'droite', libelle: 'Droite y = k', trait: 'tirets', calcul: 'k' },
      ],
      description:
        'g croît jusqu’à son sommet, environ 73,58 en x = 10, puis décroît. Faites monter la droite y = k de 10 à 80 : sous le sommet, elle coupe la courbe deux fois, une sur la montée et une sur la descente ; au-dessus, aucune. Seul k égal au sommet donnerait une rencontre unique.',
      descriptionPapier:
        'Sur la figure, k vaut 40 : la droite coupe la courbe deux fois, une sur la montée et une sur la descente. Le sommet vaut environ 73,58 en x = 10.',
    },
  },
  moteur.ecranV2(
    {
      screenId: COURS_SOLUTIONS,
      titre: 'Cours : résoudre f(x) = k, balayage et dichotomie',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['resolution-approchee'],
      notes: moteur.puces(
        'Faire justifier « une seule solution » par ses trois conditions : continue, strictement monotone, k entre les valeurs aux bornes.',
      ),
    },
    'lesson',
    {
      title: 'Résoudre f(x) = k : combien de solutions, et où',
      blocks: [
        {
          kind: 'property',
          title: 'Combien de solutions',
          text: 'f continue et strictement monotone sur [a ; b], k entre f(a) et f(b) : une seule solution.',
        },
        {
          kind: 'method',
          title: 'Le balayage',
          text: 'Avancer d’un pas fixe jusqu’à dépasser k. La borne de gauche est la valeur par défaut, celle de droite, par excès.',
        },
        {
          kind: 'method',
          title: 'La dichotomie',
          text: 'Couper au milieu, garder la moitié où f(x) − k change de signe.',
        },
      ],
    },
  ),
  moteur.corrigeEtapeParEtape(
    {
      screenId: 'B2-08-A4-04-EXEMPLE',
      titre: 'Exemple guidé : couper en deux',
      diffusion: 'seance',
      brique: 'fp-worked',
      dureeMinutes: 4,
      concepts: ['resolution-approchee'],
      notes: '',
      proprietes: {
        modalite: 'solo',
        exemple: {
          id: 'b2-08-a4-exemple-dichotomie',
          enonce:
            'L(t) = 1 000/(1 + 9e^(−0,3t)) est strictement croissante sur [0 ; 24]. Encadrer la solution de L(t) = 700 par dichotomie.',
          etapes: [
            {
              id: 'premier-milieu',
              intitule: 'Premier milieu',
              raisonnement:
                'm = 12 : L(12) ≈ 802,62 > 700, la solution est dans [0 ; 12].',
              invite: 'Calculez L(12) et gardez la bonne moitié.',
            },
            {
              id: 'deuxieme-milieu',
              intitule: 'Deuxième milieu',
              raisonnement:
                'm = 6 : L(6) ≈ 401,98 < 700, la solution est dans [6 ; 12].',
              invite: 'Coupez [0 ; 12] en deux.',
            },
            {
              id: 'troisieme-milieu',
              intitule: 'Troisième milieu',
              raisonnement:
                'm = 9 : L(9) ≈ 623,11 < 700, la solution est dans [9 ; 12].',
              invite: 'Coupez [6 ; 12] en deux.',
            },
            {
              id: 'quatrieme-milieu',
              intitule: 'Quatrième milieu',
              raisonnement:
                'm = 10,5 : L(10,5) ≈ 721,67 > 700, la solution est dans [9 ; 10,5], un encadrement d’amplitude 1,5.',
              invite: 'Coupez [9 ; 12] en deux et concluez.',
            },
          ],
        },
        etayage: 0,
      },
    },
    {
      minutes: 2,
      notes: [
        'S’arrêter sur chaque choix : on garde la moitié aux bornes de laquelle L(t) − 700 change de signe.',
      ],
    },
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B2-08-A4-05-EXERCICE',
      titre: 'Exercice 3 — Quand atteindra-t-on 2 500 abonnés ?',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 8,
      concepts: ['resolution-approchee', 'resolution-par-logarithme'],
      notes: moteur.puces(
        'Dernière question : N(t) = 1 500 se résout exactement, par ln ; pas besoin de balayer.',
        'Papier : exercice 3 du livret, calculatrice en mode table.',
      ),
      proprietes: {
        renvoi: RENVOI_AU_DOSSIER,
        intitule: 'Exercice 3 — Quand atteindra-t-on 2 500 abonnés ?',
        consigne:
          'Le nombre d’abonnés au mois t vaut N(t) = 3 000 / (1 + 29e^(−0,5t)), pour t de 0 à 20. N est strictement croissante, N(0) = 100 et N(20) ≈ 2 996.',
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b2-08-a4-moitie',
            'resolution-approchee',
            true,
            'On cherche N(t) = 2 500. Dichotomie sur [0 ; 20] : N(10) ≈ 2 509,62. Quelle moitié garder ?',
            '[0 ; 10]',
            [
              ['[10 ; 20], la moitié qui suit', MAUVAISE_MOITIE],
              ['Aucune des deux', MAL_ENCADRE],
            ],
          ),
          moteur.numerique(
            'b2-08-a4-dichotomie',
            'resolution-approchee',
            'Poursuivez : N(5) ≈ 887,45 et N(7,5) ≈ 1 783,58. Quel est le quatrième milieu calculé ?',
            null,
            MILIEU_DE_LA_DICHOTOMIE.solution,
            moteur.TOLERANCE_NULLE,
            '8,75',
            MILIEU_DE_LA_DICHOTOMIE.pieges,
          ),
          moteur.numerique(
            'b2-08-a4-valeur-approchee',
            'resolution-approchee',
            'Par balayage au pas de 0,1, donnez la valeur approchée par défaut, au dixième, de la solution de N(t) = 2 500.',
            null,
            VALEUR_APPROCHEE.solution,
            moteur.TOLERANCE_NULLE,
            '9,9',
            VALEUR_APPROCHEE.pieges,
          ),
          moteur.numerique(
            'b2-08-a4-croissance',
            'resolution-par-logarithme',
            'Les abonnés arrivent le plus vite quand N(t) = 1 500, soit 29e^(−0,5t) = 1. Quel est ce mois t ? Arrondir au dixième.',
            null,
            CROISSANCE_MAXIMALE.solution,
            moteur.UNE_DECIMALE,
            '6,7',
            CROISSANCE_MAXIMALE.pieges,
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b2-08-a4-moitie',
        'N(0) < 2 500 < N(10) : N(t) − 2 500 change de signe sur [0 ; 10], la solution y est, et elle y est seule car N est strictement croissante.',
      ],
      [
        'b2-08-a4-dichotomie',
        'Milieux : 10, puis 5 (N(5) < 2 500, on garde [5 ; 10]), puis 7,5 (N(7,5) < 2 500, on garde [7,5 ; 10]), puis 8,75. Garder [5 ; 7,5] au troisième pas donnerait 6,25.',
      ],
      [
        'b2-08-a4-valeur-approchee',
        'N(9,9) ≈ 2 488,76 < 2 500 < N(10) ≈ 2 509,62 : la solution est entre 9,9 et 10, valeur par défaut 9,9. 10 est la valeur par excès.',
      ],
      [
        'b2-08-a4-croissance',
        '29e^(−0,5t) = 1 ⇔ e^(0,5t) = 29 ⇔ t = ln 29 ÷ 0,5 ≈ 6,7 mois. Avant, les abonnés arrivent de plus en plus vite ; après, de moins en moins vite. 29 ÷ 0,5 = 58 oublie le ln.',
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B2-08-A4-06-TABLEUR',
      titre: PLAN_DU_BALAYAGE.intitule,
      diffusion: 'seance',
      brique: 'fp-sheet',
      dureeMinutes: 6,
      concepts: ['tableur', 'resolution-approchee'],
      notes: moteur.puces(
        'Erreurs à chercher : EXP(0,5*A2) sans le signe moins ; les parenthèses du dénominateur oubliées.',
        'Papier : formule écrite sur la copie, puis les valeurs à la calculatrice en mode table.',
      ),
      proprietes: {
        modalite: 'solo',
        plan: PLAN_DU_BALAYAGE,
        questions: [
          moteur.questionDeFeuille(
            PLAN_DU_BALAYAGE,
            ATTENDUS_DU_BALAYAGE,
            'resolution-approchee',
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'B2 à B12',
        `${FORMULE_DU_BALAYAGE}, recopiée : N(t) croît ligne après ligne et franchit 2 800 entre 12 et 12,1, valeur par défaut 12. Sans le signe moins, les valeurs s’effondrent au lieu de monter.`,
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B2-08-A4-07-CAS-NEUF',
      titre: 'Cas neuf : quand revendre la machine ?',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 8,
      concepts: ['resolution-approchee', 'variations-d-une-fonction'],
      notes: moteur.puces(
        'La fonction décroît : les réflexes de l’exercice 3 sur « la moitié à garder » s’inversent.',
        'Papier : cas neuf 3 du livret, calculatrice en mode table.',
      ),
      proprietes: {
        intitule: 'Cas neuf : quand revendre la machine ?',
        consigne:
          'Une machine à coudre industrielle vaut V(t) = 500 + 8 000e^(−0,2t) euros au bout de t années, pour t de 0 à 14. L’atelier la revendra quand elle vaudra 2 000 €. Données fictives.',
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b2-08-a4-machine-nombre',
            'resolution-approchee',
            true,
            'V est strictement décroissante, V(0) = 8 500 et V(14) ≈ 986. Combien de solutions a V(t) = 2 000 ?',
            'Une seule',
            [
              ['Aucune', SANS_VARIATIONS],
              ['On ne peut pas savoir sans tracer la courbe', SANS_VARIATIONS],
            ],
          ),
          moteur.vote(
            'b2-08-a4-machine-moitie',
            'resolution-approchee',
            true,
            'Dichotomie sur [0 ; 14] : V(7) ≈ 2 472,78. Quelle moitié garder ?',
            '[7 ; 14]',
            [
              ['[0 ; 7]', MAUVAISE_MOITIE],
              ['Aucune des deux', MAL_ENCADRE],
            ],
          ),
          moteur.numerique(
            'b2-08-a4-machine',
            'resolution-approchee',
            'Par balayage, donnez la valeur approchée par défaut, au dixième d’année, de la solution.',
            null,
            AGE_DE_LA_MACHINE.solution,
            moteur.TOLERANCE_NULLE,
            '8,3',
            AGE_DE_LA_MACHINE.pieges,
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b2-08-a4-machine-nombre',
        'V est continue et strictement décroissante, et 986 < 2 000 < 8 500 : une seule solution. Monter ou descendre ne change rien, seul le sens unique compte.',
      ],
      [
        'b2-08-a4-machine-moitie',
        'V(7) > 2 000 > V(14) : V(t) − 2 000 change de signe sur [7 ; 14]. Comme V décroît, une valeur trop haute envoie à droite.',
      ],
      [
        'b2-08-a4-machine',
        'V(8,3) ≈ 2 021,11 > 2 000 > V(8,4) ≈ 1 990,99 : la solution est entre 8,3 et 8,4, valeur par défaut 8,3. 8,4 est la valeur par excès.',
      ],
    ],
  ),
];

const REMEDIATIONS: ContenuDeCours['remediations'] = {
  [VALEUR_POUR_PENTE]: RAPPEL_DU_COURS_7,
  [SANS_K]: RAPPEL_DU_COURS_7,
  [SIGNE_DE_K]: RAPPEL_DU_COURS_7,
  [SANS_CHANGEMENT_DE_SIGNE]: RAPPEL_DU_COURS_7,
  [ABSCISSE_POUR_EXTREMUM]: RAPPEL_DU_COURS_7,
  [PRODUIT_TERME_A_TERME]: COURS_DERIVER,
  [QUOTIENT_INVERSE]: COURS_DERIVER,
  [QUOTIENT_SANS_CARRE]: COURS_DERIVER,
  [SANS_U_PRIME]: COURS_DERIVER,
  [MOYEN_POUR_MARGINAL]: COURS_COUTS,
  [RECETTE_SANS_PRIX]: COURS_COUTS,
  [SEUIL_PAR_DIVISION]: 'B2-08-A3-06-GRAPHE-MARCHE',
  [SANS_VARIATIONS]: COURS_SOLUTIONS,
  [MAL_ENCADRE]: COURS_SOLUTIONS,
  [MAUVAISE_MOITIE]: COURS_SOLUTIONS,
};

const ILLUSTRATIONS = [
  ['M6', 'potager-qui-s-agrandit.webp', 'Le potager qui s’agrandit'],
  ['M7', 'deux-engrenages.webp', 'Les deux engrenages'],
] as const;

export const COURS_B2_08 = moteur.coursB2(
  [ACTE_1, ACTE_2, ACTE_3, ACTE_4, ACTE_5],
  REMEDIATIONS,
  [
    ...moteur
      .mediasDesIllustrations(IMAGES_DU_B2_08, ILLUSTRATIONS)
      .map((media) => ({ ...media, nombres: [] })),
    GRAVURE_DE_L_ACCROCHE,
  ],
  {
    slug: 'b2-08-derivees-composees-fonctions-economiques',
    titre: 'Dérivées composées et fonctions économiques',
    gabarit: 'v4',
    concepts: [...CONCEPTS_DU_COURS],
  },
);
