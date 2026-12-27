import { avecLesProduits } from '../../../../domain/cours/structure/arbre/ArbrePondere';
import type { ContenuDeCours } from '../../../../domain/cours/stockage/CoursStocke';
import * as moteur from '../../briques';
import { ACTE_5 } from './b2-09.acte-5';
import {
  AUTRES_EFFECTIFS,
  BRANCHES_ADDITIONNEES,
  CHEMIN_SANS_LETTRE,
  COMPLEMENT,
  CONCEPTS_DU_COURS,
  CONDITION_IGNOREE,
  CORRIGE_DU_TABLEAU,
  DEFECTUEUSE_DE_ROCHEFORT,
  DEVIS_PARMI_LES_PROPRIETAIRES,
  INCOMPATIBILITE,
  INCOMPLETES,
  INTERSECTION,
  INTERSECTION_DE_LA_LETTRE,
  INVERSEE,
  MAUVAIS_TOTAL,
  PAIEMENTS_EN_RETARD,
  PLAN_DU_TABLEAU_CROISE,
  PREMIER_EFFECTIF,
  PROPRIETAIRES_PARMI_LES_DEVIS,
  REPRISE_EN_TOILE_EPAISSE,
  RETARD_EN_TROIS_FOIS,
  REUNION,
  SAC_SUR_MOBILE,
  SANS_CALCUL,
  SANS_PONDERATION,
  VOILES_DEFECTUEUSES,
} from './b2-09.donnees';

const GRAVURE_DE_L_ACCROCHE = moteur.gravureDuDomainePublic({
  id: 'M9',
  chemin: '/assets/cours/gravures/v1/bernoulli-ars-conjectandi-1713.jpg',
  pageSource:
    'https://commons.wikimedia.org/wiki/File:Ars_Conjectandi_of_Jakob_Bernoulli,_1713_(1160x1130).png',
  auteur: 'Jacques Bernoulli, Ars Conjectandi',
  date: '1713',
});

const IMAGES_DU_B2_09 = '/assets/cours/b2-09/v1';
const pourComprendre = moteur.pourComprendreDans(IMAGES_DU_B2_09);
const SOURCE_DES_EXEMPLES = 'Exemple de cours, données fictives.';

const RAPPEL_DU_LYCEE = 'B2-09-A1-05-RAPPEL-LYCEE';
const COURS_CONDITIONNELLE = 'B2-09-A2-04-COURS';
const COURS_TOTALES = 'B2-09-A3-03-COURS';
const COURS_INDEPENDANCE = 'B2-09-A4-04-COURS';

const PAIEMENTS = avecLesProduits([
  {
    evenement: 'M',
    probabilite: 0.35,
    branches: [
      { evenement: 'C', probabilite: 0.8 },
      { evenement: 'C̄', probabilite: 0.2 },
    ],
  },
  {
    evenement: 'M̄',
    probabilite: 0.65,
    branches: [
      { evenement: 'C', probabilite: 0.65 },
      { evenement: 'C̄', probabilite: 0.35 },
    ],
  },
]);

const RETOURS = avecLesProduits([
  {
    evenement: 'R',
    probabilite: 0.65,
    branches: [
      { evenement: 'V', probabilite: 0.5 },
      { evenement: 'V̄', probabilite: 0.5 },
    ],
  },
  {
    evenement: 'R̄',
    probabilite: 0.35,
    branches: [
      { evenement: 'V', probabilite: 0.2 },
      { evenement: 'V̄', probabilite: 0.8 },
    ],
  },
]);

const LETTRE_ET_AVIS = avecLesProduits([
  {
    evenement: 'L',
    probabilite: 0.28,
    branches: [
      { evenement: 'S', probabilite: 0.65 },
      { evenement: 'S̄', probabilite: 0.35 },
    ],
  },
  {
    evenement: 'L̄',
    probabilite: 0.72,
    branches: [
      { evenement: 'S', probabilite: 0.65 },
      { evenement: 'S̄', probabilite: 0.35 },
    ],
  },
]);

const ACTE_1: moteur.Acte = [
  moteur.ecranV2(
    {
      screenId: 'B2-09-A1-01-ACCROCHE',
      titre: 'Probabilités conditionnelles : arbres, tableaux, indépendance',
      diffusion: 'catalogue',
      dureeMinutes: 1,
      concepts: ['probabilite-conditionnelle', 'independance'],
      notes: moteur.puces(
        'Annoncer le chemin de chaque notion : on essaie, on comprend, on refait sur un cas neuf.',
        'Annoncer les deux pauses de 15 minutes, après l’acte 2 et après l’acte 3.',
      ),
    },
    'hero',
    {
      title: 'Probabilités conditionnelles : arbres, tableaux, indépendance',
      subtitle:
        'Parmi les clients venus par la lettre, combien achètent ? D’où vient une voile défectueuse ? Le mode de paiement change-t-il le risque de retard ?',
      bgImage: GRAVURE_DE_L_ACCROCHE.chemins[0],
      bgImageAlt:
        'Page de titre de l’Ars Conjectandi de Jacques Bernoulli, publié à Bâle en 1713, l’un des premiers livres consacrés au calcul des probabilités',
    },
  ),
  moteur.ecranV2(
    {
      screenId: 'B2-09-A1-02-DOSSIER',
      titre: 'Le dossier des clients de l’atelier',
      diffusion: 'catalogue',
      dureeMinutes: 2,
      concepts: ['probabilite-conditionnelle', 'probabilites-totales'],
      notes: moteur.puces('1 min de lecture silencieuse ; ne rien calculer.'),
    },
    'table',
    {
      title: 'Le dossier des clients de l’atelier',
      subtitle:
        'Ce que sait Hélène Garnier avant de lire ses clients par groupes.',
      columns: [...moteur.COLONNES_DU_DOSSIER],
      rows: [
        {
          rubrique: 'La boutique en ligne',
          contenu:
            'Les sacs et les accessoires de l’atelier se vendent en ligne. Une partie des clients arrive par la lettre d’information, les autres par la recherche.',
        },
        {
          rubrique: 'Les deux ateliers',
          contenu:
            'Les voiles sont cousues à La Rochelle et à Rochefort. Chaque atelier a sa propre part de voiles défectueuses.',
        },
        {
          rubrique: 'Les paiements',
          contenu:
            'Les clients paient en une fois ou en trois fois, sur mobile ou sur ordinateur. Quelques paiements arrivent en retard.',
        },
      ],
      note: moteur.DONNEES_FICTIVES_DU_B2,
    },
  ),
  {
    screenId: 'B2-09-A1-03-MISSION',
    titre: 'Votre mission : lire les clients par groupes',
    diffusion: 'seance',
    brique: 'fp-pro',
    dureeMinutes: 5,
    concepts: ['probabilite-conditionnelle', 'independance'],
    notes: moteur.puces(
      'Lecture à voix haute du courriel (1 min), puis 3 min d’écriture individuelle et 1 min de mise en commun au pupitre.',
      'Question 1 : faire dire que « parmi les clients de la lettre » restreint le groupe qu’on regarde.',
      'Question 3 : laisser ouvert ; c’est l’acte 4.',
      'Papier : trois lignes d’écriture dans le livret.',
    ),
    proprietes: {
      metier:
        'Assistant·e de gestion — Atelier Rivage (voilerie artisanale, 14 salariés, La Rochelle)',
      situation:
        'Lundi, 9 h. Hélène Garnier écrit : « Je voudrais mieux connaître nos clients : ceux de la lettre achètent-ils plus que les autres ? Quand une voile revient défectueuse, de quel atelier vient-elle le plus souvent ? Et le paiement en trois fois augmente-t-il les retards ? » Marc Lefèvre, l’expert-comptable, ajoute : « Attention, la part des acheteurs parmi les clients de la lettre n’est pas la part des clients de la lettre parmi les acheteurs. »',
      geste:
        'Sans calculatrice, répondez aux trois questions à partir du dossier.',
      consequence:
        'Confondre les groupes fait viser le mauvais atelier ou la mauvaise lettre d’information.',
      questionsLibres: [
        {
          id: 'b2-09-a1-mission:lettre',
          question:
            '« Parmi les clients de la lettre, la part qui achète » : sur quel groupe compte-t-on ?',
          placeholder: 'On compte sur…',
        },
        {
          id: 'b2-09-a1-mission:atelier',
          question:
            'Un atelier qui coud peu de voiles peut-il fournir beaucoup des défectueuses ?',
          placeholder: 'Oui ou non, parce que…',
        },
        {
          id: 'b2-09-a1-mission:retard',
          question:
            'Comment savoir si le paiement en trois fois change le risque de retard ?',
          placeholder: 'On pourrait comparer…',
        },
      ],
    },
  },
  moteur.voteQuiOuvre(
    {
      screenId: 'B2-09-A1-04-VOTE-LYCEE',
      titre: 'Vote : les probabilités du lycée, deux questions',
      dureeMinutes: 6,
      concepts: ['probabilite-d-un-evenement'],
      notes: moteur.puces(
        'Avant la révélation, faire dire ce que vaut la probabilité de l’univers : 1.',
        'Correction de « 0,85 » : 1 − 0,15.',
        'Correction de « 0,75 » : 0,5 + 0,4 − 0,15.',
      ),
    },
    [
      moteur.vote(
        'b2-09-a1-vote-contraire',
        'probabilite-d-un-evenement',
        false,
        'Dans un sac, la probabilité de tirer une bille rouge vaut 0,15. Que vaut la probabilité de ne pas tirer une bille rouge ?',
        '0,85',
        [
          ['0,15', COMPLEMENT],
          ['1,15', COMPLEMENT],
        ],
      ),
      moteur.vote(
        'b2-09-a1-vote-reunion',
        'probabilite-d-un-evenement',
        false,
        'P(A) = 0,5, P(B) = 0,4 et P(A ∩ B) = 0,15. Que vaut P(A ∪ B) ?',
        '0,75',
        [
          ['0,9', REUNION],
          ['1,05', REUNION],
        ],
      ),
    ],
  ),
  moteur.ecranV2(
    {
      screenId: RAPPEL_DU_LYCEE,
      titre: 'Ce que l’on reprend du lycée',
      diffusion: 'catalogue',
      dureeMinutes: 2,
      concepts: ['probabilite-d-un-evenement'],
      notes: moteur.puces(
        'Question : « Si A et B n’ont aucun cas commun, que vaut P(A ∪ B) ? » P(A) + P(B).',
      ),
    },
    'lesson',
    {
      title: 'Ce que l’on reprend du lycée',
      blocks: [
        {
          kind: 'property',
          title: 'Le contraire',
          text: 'Ā regroupe tous les cas où A n’arrive pas.',
          formula: 'P(Ā) = 1 − P(A)',
        },
        {
          kind: 'property',
          title: 'A et B, A ou B',
          text: 'A ∩ B : les deux arrivent. A ∪ B : au moins un arrive ; la partie commune ne se compte qu’une fois.',
          formula: 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B)',
        },
      ],
    },
  ),
];

const ACTE_2: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B2-09-A2-01-QUESTION',
      titre: 'Vote : parmi qui compte-t-on ?',
      dureeMinutes: 4,
      concepts: ['probabilite-conditionnelle'],
      notes: moteur.puces(
        'Correction de « 0,25 » : 40 ÷ 160.',
        'Correction de « Par le nombre d’acheteurs » : la condition est l’achat.',
      ),
    },
    [
      moteur.vote(
        'b2-09-a2-vote-groupe',
        'probabilite-conditionnelle',
        false,
        'Sur 800 visiteurs, 240 achètent. 160 viennent d’un réseau social, dont 40 achètent. Parmi les visiteurs venus du réseau, quelle part achète ?',
        '0,25',
        [
          ['0,05', MAUVAIS_TOTAL],
          ['0,3', CONDITION_IGNOREE],
        ],
      ),
      moteur.vote(
        'b2-09-a2-vote-sens',
        'probabilite-conditionnelle',
        false,
        '« Parmi les acheteurs, la part venue du réseau social. » Par quoi divise-t-on ?',
        'Par le nombre d’acheteurs',
        [
          ['Par le nombre de visiteurs venus du réseau', INVERSEE],
          ['Par le nombre total de visiteurs', MAUVAIS_TOTAL],
        ],
      ),
    ],
  ),
  pourComprendre(
    {
      screenId: 'B2-09-A2-02-ENFANT-RUISSEAUX',
      titre: 'Les ruisseaux qui se partagent',
      concepts: ['probabilite-conditionnelle'],
    },
    {
      fichier: 'ruisseaux-qui-se-partagent.webp',
      imageAlt:
        'Une source en haut d’une colline. Son eau se partage en deux ruisseaux, l’un large, l’autre étroit ; chaque ruisseau se partage à nouveau en deux. En bas, quatre petits bassins recueillent l’eau, plus ou moins remplis.',
      regle:
        'Sur un arbre pondéré, P(A ∩ B) = P(A) × P_A(B) : on multiplie le long d’un chemin, et les branches d’un même nœud somment à 1.',
    },
    'Question : « Toute l’eau de la source arrive-t-elle dans les bassins ? » Oui : les quatre produits somment à 1.',
  ),
  moteur.ecranV2(
    {
      screenId: 'B2-09-A2-03-ARBRE-PAIEMENTS',
      titre: 'Un arbre pondéré, produits au bout des chemins',
      diffusion: 'catalogue',
      dureeMinutes: 1,
      concepts: ['probabilite-conditionnelle'],
      notes: moteur.puces(
        'Lire l’arbre de gauche à droite : la première génération, puis la seconde, puis les produits.',
        'Faire vérifier que chaque nœud somme à 1, et que les quatre produits aussi.',
      ),
    },
    'arbre',
    {
      title: 'Le paiement sur la boutique',
      subtitle: SOURCE_DES_EXEMPLES,
      branches: PAIEMENTS,
      reading:
        'M : le client paie sur mobile ; C : il paie par carte. Le chemin M puis C porte 0,35 × 0,8 = 0,28.',
      description:
        'Arbre pondéré à deux générations. De la racine partent M, 0,35, et M̄, 0,65. Sous M : C, 0,8, et C̄, 0,2. Sous M̄ : C, 0,65, et C̄, 0,35. Au bout des chemins, les produits : 0,28 ; 0,07 ; 0,4225 ; 0,2275.',
    },
  ),
  moteur.ecranV2(
    {
      screenId: COURS_CONDITIONNELLE,
      titre: 'Cours : la probabilité de B sachant A',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['probabilite-conditionnelle'],
      notes: moteur.puces(
        'Faire lire P_A(B) à voix haute : « probabilité de B sachant A ».',
        'Faire souligner la condition dans la phrase : « parmi… », « sachant… ».',
      ),
    },
    'lesson',
    {
      title: 'La probabilité de B sachant A',
      blocks: [
        {
          kind: 'definition',
          title: 'Sachant A',
          text: 'P_A(B) est la part des B parmi les A. A est la condition : P_A(B) n’est pas P_B(A).',
          formula:
            'P_A(B) = P(A ∩ B) ÷ P(A)\nP_A(B) = effectif de A ∩ B ÷ effectif de A',
        },
        {
          kind: 'property',
          title: 'Sur l’arbre',
          text: 'La branche de A vers B porte P_A(B). Le bout du chemin porte P(A ∩ B) : on multiplie. Un nœud somme à 1.',
          formula: 'P(A ∩ B) = P(A) × P_A(B)',
        },
      ],
    },
  ),
  moteur.corrigeEtapeParEtape(
    {
      screenId: 'B2-09-A2-05-EXEMPLE',
      titre: 'Exemple guidé : les envois en point relais',
      diffusion: 'seance',
      brique: 'fp-worked',
      dureeMinutes: 5,
      concepts: ['probabilite-conditionnelle'],
      notes: '',
      proprietes: {
        modalite: 'solo',
        exemple: {
          id: 'b2-09-a2-exemple-envois',
          enonce:
            '45 % des colis partent en point relais (R). 90 % d’entre eux arrivent à l’heure (H) ; parmi les autres, 70 %. Construire l’arbre, puis calculer P(R ∩ H).',
          etapes: [
            {
              id: 'premiere-generation',
              intitule: 'La première génération',
              raisonnement: 'P(R) = 0,45 et P(R̄) = 1 − 0,45 = 0,55.',
              invite: 'Quelles branches partent de la racine ?',
            },
            {
              id: 'seconde-generation',
              intitule: 'La seconde génération',
              raisonnement:
                '« 90 % d’entre eux » est une part parmi les R : P_R(H) = 0,9 et P_R(H̄) = 0,1. Sous R̄ : 0,7 et 0,3.',
              invite: 'Quelles sont les quatre branches suivantes ?',
            },
            {
              id: 'chemin',
              intitule: 'Le chemin R puis H',
              raisonnement:
                'P(R ∩ H) = 0,45 × 0,9 = 0,405. 0,9 est P_R(H), sur la branche, pas P(R ∩ H).',
              invite: 'Que vaut P(R ∩ H) ?',
            },
            {
              id: 'effectifs',
              intitule: 'Le même calcul en effectifs',
              raisonnement:
                'Sur 2 000 colis : 900 en point relais, dont 810 à l’heure. P_R(H) = 810 ÷ 900 = 0,9 : on divise par la ligne R, pas par 2 000.',
              invite:
                'Sur 2 000 colis, 900 sont en point relais, dont 810 à l’heure. Comment retrouver P_R(H) ?',
            },
          ],
        },
        etayage: 0,
      },
    },
    {
      minutes: 2,
      notes: [
        'S’arrêter sur l’étape 2 : « d’entre eux » annonce une probabilité conditionnelle.',
      ],
    },
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B2-09-A2-06-EXERCICE',
      titre: 'Exercice 1 — L’arbre des clients de la lettre',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 7,
      concepts: ['probabilite-conditionnelle', 'probabilite-d-un-evenement'],
      notes: moteur.puces(
        'Faire dessiner l’arbre sur papier, chaque nœud complété à 1, avant toute question.',
        'Papier : exercice 1 du livret.',
      ),
      proprietes: {
        intitule: 'Exercice 1 — L’arbre des clients de la lettre',
        consigne:
          '40 % des clients de la boutique sont venus par la lettre d’information (L). Parmi eux, 55 % achètent (A) ; parmi les autres clients, 20 % achètent.',
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b2-09-a2-lecture',
            'probabilite-conditionnelle',
            true,
            'Sur l’arbre, que représente 0,55 ?',
            'P_L(A)',
            [
              ['P(L ∩ A)', INTERSECTION],
              ['P(A)', CONDITION_IGNOREE],
            ],
          ),
          moteur.numerique(
            'b2-09-a2-intersection',
            'probabilite-conditionnelle',
            'Combien vaut P(L ∩ A) ? Arrondir au centième.',
            null,
            INTERSECTION_DE_LA_LETTRE.solution,
            moteur.DEUX_DECIMALES,
            '0,22',
            INTERSECTION_DE_LA_LETTRE.pieges,
          ),
          moteur.vote(
            'b2-09-a2-complement',
            'probabilite-d-un-evenement',
            true,
            'Que vaut P_L̄(Ā), la part des non-acheteurs parmi les clients venus autrement ?',
            '0,8',
            [
              ['0,45', COMPLEMENT],
              ['0,2', COMPLEMENT],
            ],
          ),
          moteur.numerique(
            'b2-09-a2-chemin',
            'probabilite-conditionnelle',
            'Combien vaut P(L̄ ∩ Ā) ? Arrondir au centième.',
            null,
            CHEMIN_SANS_LETTRE.solution,
            moteur.DEUX_DECIMALES,
            '0,48',
            CHEMIN_SANS_LETTRE.pieges,
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b2-09-a2-lecture',
        '« Parmi eux, 55 % » est une part parmi les clients de la lettre : 0,55 est P_L(A), sur la branche de L vers A.',
      ],
      [
        'b2-09-a2-intersection',
        'P(L ∩ A) = P(L) × P_L(A) = 0,4 × 0,55 = 0,22. Additionner les deux branches ne suit pas un chemin ; répondre 0,55 confond P_L(A) et P(L ∩ A).',
      ],
      [
        'b2-09-a2-complement',
        'Le nœud L̄ porte A, 0,2, et Ā : P_L̄(Ā) = 1 − 0,2 = 0,8. 0,45 complète le nœud L, pas celui-ci.',
      ],
      [
        'b2-09-a2-chemin',
        'P(L̄) = 1 − 0,4 = 0,6, puis P(L̄ ∩ Ā) = 0,6 × 0,8 = 0,48. Additionner donne 1,4, plus que 1.',
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B2-09-A2-07-TABLEAU-CROISE',
      titre: 'Exercice 2 — Le tableau croisé des 1 000 commandes',
      diffusion: 'seance',
      brique: 'fp-table-build',
      dureeMinutes: 7,
      concepts: ['probabilite-conditionnelle'],
      notes: moteur.puces(
        'Faire écrire sur papier quelle ligne porte 35 %, et laquelle 20 %.',
        'Papier : tableau du livret, rempli à la main.',
      ),
      proprietes: {
        modalite: 'solo',
        plan: PLAN_DU_TABLEAU_CROISE,
        questions: [
          moteur.questionDeTableau(
            'b2-09-a2-tableau-croise',
            'probabilite-conditionnelle',
            [PREMIER_EFFECTIF, ...AUTRES_EFFECTIFS],
            0,
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: [
        'Projeter le tableau juste ; faire vérifier que les totaux des deux colonnes saisies redonnent 1 000.',
      ],
    },
    [
      [
        'b2-09-a2-tableau-croise',
        `${CORRIGE_DU_TABLEAU}. Les parts se prennent sur la ligne : 35 % des 1 000 commandes mélange les deux groupes.`,
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B2-09-A2-08-CAS-NEUF',
      titre: 'Cas neuf : les devis du salon nautique',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 7,
      concepts: ['probabilite-conditionnelle'],
      notes: moteur.puces(
        'Faire dresser le tableau croisé avant de diviser : combien de devis en tout ?',
        'Papier : cas neuf 1 du livret.',
        'Transition : « On sait descendre l’arbre. Comment obtenir P(B) toute seule, puis remonter ? »',
      ),
      proprietes: {
        intitule: 'Cas neuf : les devis du salon nautique',
        consigne:
          '500 visiteurs du salon nautique : 200 ont déjà un bateau (B), dont 62 demandent un devis (D). Parmi les 300 autres, 99 demandent un devis.',
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b2-09-a2-neuf-ligne',
            'probabilite-conditionnelle',
            'Combien vaut P_B(D) ? Arrondir au centième.',
            null,
            DEVIS_PARMI_LES_PROPRIETAIRES.solution,
            moteur.DEUX_DECIMALES,
            '0,31',
            DEVIS_PARMI_LES_PROPRIETAIRES.pieges,
          ),
          moteur.numerique(
            'b2-09-a2-neuf-colonne',
            'probabilite-conditionnelle',
            'Combien vaut P_D(B) ? Arrondir au centième.',
            null,
            PROPRIETAIRES_PARMI_LES_DEVIS.solution,
            moteur.DEUX_DECIMALES,
            '0,39',
            PROPRIETAIRES_PARMI_LES_DEVIS.pieges,
          ),
          moteur.vote(
            'b2-09-a2-neuf-lecture',
            'probabilite-conditionnelle',
            true,
            'Que représente 99 ÷ 300 ?',
            'P_B̄(D)',
            [
              ['P(B̄ ∩ D)', INTERSECTION],
              ['P_D(B̄)', INVERSEE],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b2-09-a2-neuf-ligne',
        'Sachant B, on ne garde que les 200 propriétaires : 62 ÷ 200 = 0,31. Diviser par 500 donne P(B ∩ D).',
      ],
      [
        'b2-09-a2-neuf-colonne',
        'Sachant D, on ne garde que les devis : 62 + 99 = 161, puis 62 ÷ 161 ≈ 0,39. La condition a changé, le diviseur aussi.',
      ],
      [
        'b2-09-a2-neuf-lecture',
        '300 est l’effectif des visiteurs sans bateau : c’est la part des devis parmi eux, P_B̄(D).',
      ],
    ],
  ),
];

const ACTE_3: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B2-09-A3-01-QUESTION',
      titre: 'Vote : descendre, puis remonter',
      dureeMinutes: 4,
      concepts: ['probabilites-totales', 'probabilite-conditionnelle'],
      notes: moteur.puces(
        'Correction de « Deux » : l’un passe par M, l’autre par M̄.',
        'Correction de « P_D(F) » : on sait déjà que la voile est défectueuse.',
      ),
    },
    [
      moteur.vote(
        'b2-09-a3-vote-chemins',
        'probabilites-totales',
        false,
        'Un client paie sur mobile (M) ou non (M̄), puis par carte (C) ou non. Sur cet arbre, combien de chemins finissent par C ?',
        'Deux',
        [
          ['Un seul, celui qui passe par M', INCOMPLETES],
          ['Un seul, celui qui passe par M̄', INCOMPLETES],
        ],
      ),
      moteur.vote(
        'b2-09-a3-vote-condition',
        'probabilite-conditionnelle',
        false,
        'D : la voile est défectueuse ; F : elle vient de Rochefort. Une voile revient défectueuse. Quelle probabilité dit si elle vient de Rochefort ?',
        'P_D(F)',
        [
          ['P_F(D)', INVERSEE],
          ['P(F)', CONDITION_IGNOREE],
        ],
      ),
    ],
  ),
  moteur.ecranV2(
    {
      screenId: 'B2-09-A3-02-ARBRE-RETOURS',
      titre: 'Deux chemins mènent à V',
      diffusion: 'catalogue',
      dureeMinutes: 1,
      concepts: ['probabilites-totales', 'probabilite-conditionnelle'],
      notes: moteur.puces(
        'Faire repasser au doigt les deux chemins qui finissent par V.',
        'Faire dire que P_V(R) ne se lit sur aucune branche : il se calcule.',
      ),
    },
    'arbre',
    {
      title: 'Les clients qui reviennent',
      subtitle: SOURCE_DES_EXEMPLES,
      branches: RETOURS,
      reading:
        'R : le client est de la région ; V : il revient. P(V) = 0,325 + 0,07 = 0,395, puis P_V(R) = 0,325 ÷ 0,395 ≈ 0,82.',
      description:
        'Arbre pondéré à deux générations. R, le client est de la région : 0,65 ; R̄ : 0,35. Sous R : V, il revient, 0,5, et V̄, 0,5. Sous R̄ : V, 0,2, et V̄, 0,8. Produits : 0,325 ; 0,325 ; 0,07 ; 0,28.',
    },
  ),
  moteur.ecranV2(
    {
      screenId: COURS_TOTALES,
      titre: 'Cours : les probabilités totales, puis remonter l’arbre',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['probabilites-totales', 'probabilite-conditionnelle'],
      notes: moteur.puces(
        'Faire nommer la partition avant d’écrire la formule.',
      ),
    },
    'lesson',
    {
      title: 'Probabilités totales, puis remonter l’arbre',
      blocks: [
        {
          kind: 'property',
          title: 'Les probabilités totales',
          text: 'A et Ā forment une partition : tout cas est dans l’un, et un seul. P(B) additionne tous les chemins qui finissent par B, chacun multiplié.',
          formula: 'P(B) = P(A) × P_A(B) + P(Ā) × P_Ā(B)',
        },
        {
          kind: 'property',
          title: 'Remonter l’arbre',
          text: 'On sait que B est arrivé : on divise le chemin A puis B par P(B).',
          formula: 'P_B(A) = P(A ∩ B) ÷ P(B)',
        },
      ],
    },
  ),
  moteur.corrigeEtapeParEtape(
    {
      screenId: 'B2-09-A3-04-EXEMPLE',
      titre: 'Exemple guidé : les rouleaux de toile refusés',
      diffusion: 'seance',
      brique: 'fp-worked',
      dureeMinutes: 5,
      concepts: ['probabilites-totales', 'probabilite-conditionnelle'],
      notes: '',
      proprietes: {
        modalite: 'solo',
        exemple: {
          id: 'b2-09-a3-exemple-rouleaux',
          enonce:
            '75 % des rouleaux de toile viennent du fournisseur habituel (H), les autres d’un nouveau. 4 % des rouleaux habituels sont refusés (X), contre 14 % des nouveaux. Calculer P(X), puis P_X(H).',
          etapes: [
            {
              id: 'partition',
              intitule: 'La partition',
              raisonnement:
                'Un rouleau vient du fournisseur habituel ou non : H et H̄ forment une partition. P(H̄) = 1 − 0,75 = 0,25.',
              invite: 'Quelle est la partition ?',
            },
            {
              id: 'chemins',
              intitule: 'Les deux chemins vers X',
              raisonnement:
                'H puis X : 0,75 × 0,04 = 0,03. H̄ puis X : 0,25 × 0,14 = 0,035.',
              invite: 'Que vaut chaque chemin ?',
            },
            {
              id: 'somme',
              intitule: 'La somme',
              raisonnement:
                'P(X) = 0,03 + 0,035 = 0,065. Ajouter 0,04 et 0,14 oublierait que les deux groupes n’ont pas la même taille.',
              invite: 'Que vaut P(X) ?',
            },
            {
              id: 'remonter',
              intitule: 'Remonter l’arbre',
              raisonnement:
                'P_X(H) = 0,03 ÷ 0,065 ≈ 0,46. La branche, 0,04, est P_H(X) : l’autre sens.',
              invite:
                'Un rouleau est refusé. Quelle est la probabilité qu’il soit du fournisseur habituel ?',
            },
          ],
        },
        etayage: 0,
      },
    },
    {
      minutes: 2,
      notes: [
        'S’arrêter sur l’étape 4 : 0,46 est plus petit que 0,75 ; savoir X a changé la probabilité de H.',
      ],
    },
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B2-09-A3-05-EXERCICE',
      titre: 'Exercice 3 — Les voiles défectueuses',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 9,
      concepts: ['probabilites-totales', 'probabilite-conditionnelle'],
      notes: moteur.puces(
        'Faire dessiner l’arbre des ateliers, puis repérer les chemins qui finissent par D.',
        'Papier : exercice 3 du livret.',
      ),
      proprietes: {
        intitule: 'Exercice 3 — Les voiles défectueuses',
        consigne:
          '70 % des voiles sont cousues à La Rochelle (R), les autres à Rochefort (F). 4 % des voiles de La Rochelle sont défectueuses (D), contre 9 % de celles de Rochefort.',
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b2-09-a3-formule',
            'probabilites-totales',
            true,
            'Quelle écriture donne P(D) ?',
            'P(D) = 0,7 × 0,04 + 0,3 × 0,09',
            [
              ['P(D) = 0,04 + 0,09', SANS_PONDERATION],
              ['P(D) = 0,7 × 0,04', INCOMPLETES],
            ],
          ),
          moteur.numerique(
            'b2-09-a3-defaut',
            'probabilites-totales',
            'Combien vaut P(D) ? Arrondir au millième.',
            null,
            VOILES_DEFECTUEUSES.solution,
            moteur.TROIS_DECIMALES,
            '0,055',
            VOILES_DEFECTUEUSES.pieges,
          ),
          moteur.vote(
            'b2-09-a3-remonter',
            'probabilite-conditionnelle',
            true,
            'Une voile est défectueuse. Quelle écriture donne la probabilité qu’elle vienne de Rochefort ?',
            'P(F ∩ D) ÷ P(D)',
            [
              ['P(F ∩ D) ÷ P(F)', INVERSEE],
              ['P(F) × P_F(D)', INTERSECTION],
            ],
          ),
          moteur.numerique(
            'b2-09-a3-rochefort',
            'probabilite-conditionnelle',
            'Combien vaut P_D(F) ? Arrondir au centième.',
            null,
            DEFECTUEUSE_DE_ROCHEFORT.solution,
            moteur.DEUX_DECIMALES,
            '0,49',
            DEFECTUEUSE_DE_ROCHEFORT.pieges,
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: [
        'Faire remarquer que Rochefort, qui coud 30 % des voiles, fournit près de la moitié des défectueuses : c’est la question 2 de la mission.',
      ],
    },
    [
      [
        'b2-09-a3-formule',
        'R et F forment une partition : P(D) somme les deux chemins, chacun multiplié. Ajouter 0,04 et 0,09 oublie que les ateliers n’ont pas la même taille ; garder 0,7 × 0,04 oublie Rochefort.',
      ],
      [
        'b2-09-a3-defaut',
        'P(D) = 0,7 × 0,04 + 0,3 × 0,09 = 0,028 + 0,027 = 0,055.',
      ],
      [
        'b2-09-a3-remonter',
        'On sait que la voile est défectueuse : D est la condition, on divise par P(D). Diviser par P(F) redonne P_F(D), la branche de l’arbre.',
      ],
      [
        'b2-09-a3-rochefort',
        'P(F ∩ D) = 0,3 × 0,09 = 0,027, puis 0,027 ÷ 0,055 ≈ 0,49. 0,09 est la branche ; 0,027 est le chemin ; 0,3 oublie la condition.',
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B2-09-A3-06-CAS-NEUF',
      titre: 'Cas neuf : le paiement en trois fois',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 7,
      concepts: ['probabilites-totales', 'probabilite-conditionnelle'],
      notes: moteur.puces(
        'Papier : cas neuf 2 du livret.',
        'Transition : « Payer en trois fois change le risque de retard. Comment le prouver par le calcul ? »',
      ),
      proprietes: {
        intitule: 'Cas neuf : le paiement en trois fois',
        consigne:
          '30 % des paiements se font en trois fois (T). 16 % d’entre eux arrivent en retard (R), contre 5 % des paiements en une fois.',
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b2-09-a3-neuf-retard',
            'probabilites-totales',
            'Combien vaut P(R), la probabilité qu’un paiement arrive en retard ? Arrondir au millième.',
            null,
            PAIEMENTS_EN_RETARD.solution,
            moteur.TROIS_DECIMALES,
            '0,083',
            PAIEMENTS_EN_RETARD.pieges,
          ),
          moteur.vote(
            'b2-09-a3-neuf-sens',
            'probabilite-conditionnelle',
            true,
            'Hélène demande : « Parmi les paiements en retard, la part de ceux en trois fois. » Quelle probabilité cherche-t-elle ?',
            'P_R(T)',
            [
              ['P_T(R)', INVERSEE],
              ['P(T ∩ R)', INTERSECTION],
            ],
          ),
          moteur.numerique(
            'b2-09-a3-neuf-trois-fois',
            'probabilite-conditionnelle',
            'Combien vaut cette part ? Arrondir au centième.',
            null,
            RETARD_EN_TROIS_FOIS.solution,
            moteur.DEUX_DECIMALES,
            '0,58',
            RETARD_EN_TROIS_FOIS.pieges,
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: [
        'Faire remarquer que 30 % des paiements fournissent plus de la moitié des retards.',
      ],
    },
    [
      [
        'b2-09-a3-neuf-retard',
        'P(R) = 0,3 × 0,16 + 0,7 × 0,05 = 0,048 + 0,035 = 0,083. Additionner 0,16 et 0,05 oublie la taille des deux groupes.',
      ],
      [
        'b2-09-a3-neuf-sens',
        '« Parmi les paiements en retard » : la condition est R. P_T(R) est la branche de l’arbre, 0,16.',
      ],
      [
        'b2-09-a3-neuf-trois-fois',
        'P(T ∩ R) ÷ P(R) = 0,048 ÷ 0,083 ≈ 0,58. 0,3 oublie la condition.',
      ],
    ],
  ),
];

const ACTE_4: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B2-09-A4-01-QUESTION',
      titre: 'Vote : indépendants ou incompatibles ?',
      dureeMinutes: 4,
      concepts: ['independance'],
      notes: moteur.puces(
        'Correction de « Non » : savoir R rend F impossible.',
      ),
    },
    [
      moteur.vote(
        'b2-09-a4-vote-incompatibles',
        'independance',
        false,
        'Une voile ne peut pas être cousue à la fois à La Rochelle (R) et à Rochefort (F). R et F sont-ils indépendants ?',
        'Non',
        [
          ['Oui', INCOMPATIBILITE],
          ['On ne peut pas le savoir', SANS_CALCUL],
        ],
      ),
      moteur.vote(
        'b2-09-a4-vote-calcul',
        'independance',
        false,
        'Pour affirmer que deux événements sont indépendants, que faut-il ?',
        'Un calcul qui compare deux probabilités',
        [
          ['Une intuition', SANS_CALCUL],
          ['Deux événements qui n’arrivent jamais ensemble', INCOMPATIBILITE],
        ],
      ),
    ],
  ),
  pourComprendre(
    {
      screenId: 'B2-09-A4-02-ENFANT-PIECE',
      titre: 'La pièce et la météo',
      concepts: ['independance'],
    },
    {
      fichier: 'piece-et-meteo.webp',
      imageAlt:
        'Deux scènes côte à côte : une pièce lancée en l’air sous un grand soleil, puis la même pièce lancée sous la pluie. Sous chaque scène, la même petite balance, parfaitement équilibrée entre pile et face.',
      regle:
        'A et B sont indépendants quand P_A(B) = P(B) : savoir A ne change pas la chance de B.',
    },
    'Question : « Une pièce peut-elle tomber à la fois sur pile et sur face ? » Non : pile et face sont incompatibles, et pas indépendants.',
  ),
  moteur.ecranV2(
    {
      screenId: 'B2-09-A4-03-ARBRE-LETTRE',
      titre: 'Un arbre aux branches qui se répètent',
      diffusion: 'catalogue',
      dureeMinutes: 1,
      concepts: ['independance'],
      notes: moteur.puces(
        'Faire remarquer que S porte la même probabilité sous L et sous L̄.',
      ),
    },
    'arbre',
    {
      title: 'La lettre et la satisfaction',
      subtitle: SOURCE_DES_EXEMPLES,
      branches: LETTRE_ET_AVIS,
      reading:
        'P_L(S) = P_L̄(S) = 0,65 : savoir que le client vient de la lettre ne change pas sa chance d’être satisfait.',
      description:
        'Arbre pondéré à deux générations. L, le client vient de la lettre : 0,28 ; L̄ : 0,72. Sous L : S, il est satisfait, 0,65, et S̄, 0,35. Sous L̄, les mêmes : S, 0,65, et S̄, 0,35. Produits : 0,182 ; 0,098 ; 0,468 ; 0,252.',
    },
  ),
  moteur.ecranV2(
    {
      screenId: COURS_INDEPENDANCE,
      titre: 'Cours : justifier l’indépendance',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['independance'],
      notes: moteur.puces(
        'Faire écrire les deux justifications possibles : une seule suffit.',
      ),
    },
    'lesson',
    {
      title: 'Justifier l’indépendance',
      blocks: [
        {
          kind: 'definition',
          title: 'Indépendants',
          text: 'Savoir A ne change pas la chance de B. On calcule deux nombres, on les compare, on conclut.',
          formula: 'P(A ∩ B) = P(A) × P(B)\nou P_A(B) = P(B)',
        },
        {
          kind: 'property',
          title: 'Incompatibles',
          text: 'Ils n’arrivent jamais ensemble. Si leurs probabilités ne sont pas nulles, ils ne sont pas indépendants : savoir A rend B impossible.',
          formula: 'P(A ∩ B) = 0',
        },
      ],
    },
  ),
  moteur.corrigeEtapeParEtape(
    {
      screenId: 'B2-09-A4-05-EXEMPLE',
      titre: 'Exemple guidé : la lettre et les sacs',
      diffusion: 'seance',
      brique: 'fp-worked',
      dureeMinutes: 4,
      concepts: ['independance'],
      notes: '',
      proprietes: {
        modalite: 'solo',
        exemple: {
          id: 'b2-09-a4-exemple-independance',
          enonce:
            'Un samedi, sur 240 clients, 84 viennent de la lettre (L), 120 achètent un sac (B) et 42 font les deux. L et B sont-ils indépendants ? Le justifier de deux façons.',
          etapes: [
            {
              id: 'probabilites',
              intitule: 'Les probabilités de L et de B',
              raisonnement: 'P(L) = 84 ÷ 240 = 0,35 ; P(B) = 120 ÷ 240 = 0,5.',
              invite: 'Que valent P(L) et P(B) ?',
            },
            {
              id: 'produit',
              intitule: 'Le produit et l’intersection',
              raisonnement:
                '0,35 × 0,5 = 0,175 et P(L ∩ B) = 42 ÷ 240 = 0,175. Égaux : L et B sont indépendants.',
              invite: 'P(L ∩ B) est-elle égale à P(L) × P(B) ?',
            },
            {
              id: 'conditionnelle',
              intitule: 'Par la probabilité conditionnelle',
              raisonnement:
                'P_L(B) = 42 ÷ 84 = 0,5 : c’est P(B). Savoir L ne change pas la chance de B.',
              invite: 'P_L(B) est-elle égale à P(B) ?',
            },
          ],
        },
        etayage: 0,
      },
    },
    {
      minutes: 2,
      notes: [
        'S’arrêter sur l’étape 3 : on compare P_L(B) à P(B), pas à P(L).',
      ],
    },
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B2-09-A4-06-EXERCICE',
      titre: 'Exercice 4 — Lettre, mobile et sac',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 7,
      concepts: ['independance', 'probabilite-conditionnelle'],
      notes: moteur.puces(
        'Faire écrire les deux nombres à comparer avant de calculer.',
        'Papier : exercice 4 du livret.',
      ),
      proprietes: {
        intitule: 'Exercice 4 — Lettre, mobile et sac',
        consigne:
          'Un autre mois, sur 500 clients : 150 viennent de la lettre (L), 100 achètent un sac (B), 30 font les deux. 225 sont sur mobile (M), dont 60 achètent un sac.',
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b2-09-a4-lettre-sac',
            'independance',
            true,
            'Que sont L et B ?',
            'Indépendants',
            [
              ['Non indépendants', SANS_CALCUL],
              ['Incompatibles', INCOMPATIBILITE],
            ],
          ),
          moteur.numerique(
            'b2-09-a4-mobile',
            'probabilite-conditionnelle',
            'Combien vaut P_M(B) ? Arrondir au centième.',
            null,
            SAC_SUR_MOBILE.solution,
            moteur.DEUX_DECIMALES,
            '0,27',
            SAC_SUR_MOBILE.pieges,
          ),
          moteur.vote(
            'b2-09-a4-mobile-sac',
            'independance',
            true,
            'Que sont M et B ?',
            'Non indépendants',
            [
              ['Indépendants', SANS_CALCUL],
              ['Incompatibles', INCOMPATIBILITE],
            ],
          ),
        ],
      },
    },
    {
      minutes: 2,
      notes: [
        'Revenir à la question 3 de la mission : P_T(R) vaut 0,16 et P(R) vaut 0,083. T et R ne sont pas indépendants : payer en trois fois va avec plus de retards.',
      ],
    },
    [
      [
        'b2-09-a4-lettre-sac',
        'P(L) = 150 ÷ 500 = 0,3 et P(B) = 100 ÷ 500 = 0,2. 0,3 × 0,2 = 0,06 et P(L ∩ B) = 30 ÷ 500 = 0,06 : indépendants. 30 clients font les deux : L et B ne sont pas incompatibles.',
      ],
      [
        'b2-09-a4-mobile',
        'P_M(B) = 60 ÷ 225 ≈ 0,27. 60 ÷ 500 = 0,12 est P(M ∩ B) ; 60 ÷ 100 = 0,6 est P_B(M).',
      ],
      [
        'b2-09-a4-mobile-sac',
        'P_M(B) ≈ 0,27 et P(B) = 0,2 : les deux nombres diffèrent. Savoir que le client est sur mobile change la chance qu’il achète un sac.',
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B2-09-A4-07-CAS-NEUF',
      titre: 'Cas neuf : le contrôle des coutures',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 7,
      concepts: ['independance', 'probabilite-conditionnelle'],
      notes: moteur.puces('Papier : cas neuf 3 du livret.'),
      proprietes: {
        intitule: 'Cas neuf : le contrôle des coutures',
        consigne:
          'Sur 2 000 coutures contrôlées, 160 sont à reprendre (E). 600 sont faites sur la machine neuve (N), dont 48 à reprendre. 800 sont en toile épaisse (K), dont 88 à reprendre.',
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b2-09-a4-neuf-epaisse',
            'probabilite-conditionnelle',
            'Combien vaut P_K(E) ? Arrondir au centième.',
            null,
            REPRISE_EN_TOILE_EPAISSE.solution,
            moteur.DEUX_DECIMALES,
            '0,11',
            REPRISE_EN_TOILE_EPAISSE.pieges,
          ),
          moteur.vote(
            'b2-09-a4-neuf-toile',
            'independance',
            true,
            'Que sont K et E ?',
            'Non indépendants',
            [
              ['Indépendants', SANS_CALCUL],
              ['Incompatibles', INCOMPATIBILITE],
            ],
          ),
          moteur.vote(
            'b2-09-a4-neuf-machine',
            'independance',
            true,
            'Que sont N et E ?',
            'Indépendants',
            [
              ['Non indépendants', SANS_CALCUL],
              ['Incompatibles', INCOMPATIBILITE],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b2-09-a4-neuf-epaisse',
        'P_K(E) = 88 ÷ 800 = 0,11. 88 ÷ 2 000 = 0,044 est P(K ∩ E) ; 88 ÷ 160 = 0,55 est P_E(K).',
      ],
      [
        'b2-09-a4-neuf-toile',
        'P_K(E) = 0,11 et P(E) = 160 ÷ 2 000 = 0,08 : la toile épaisse va avec plus de reprises. Non indépendants.',
      ],
      [
        'b2-09-a4-neuf-machine',
        'P_N(E) = 48 ÷ 600 = 0,08 et P(E) = 0,08 : la machine neuve ne change pas la part des reprises. Indépendants.',
      ],
    ],
  ),
];

const REMEDIATIONS: ContenuDeCours['remediations'] = {
  [COMPLEMENT]: RAPPEL_DU_LYCEE,
  [REUNION]: RAPPEL_DU_LYCEE,
  [INTERSECTION]: COURS_CONDITIONNELLE,
  [BRANCHES_ADDITIONNEES]: COURS_CONDITIONNELLE,
  [CONDITION_IGNOREE]: COURS_CONDITIONNELLE,
  [MAUVAIS_TOTAL]: COURS_CONDITIONNELLE,
  [INVERSEE]: COURS_CONDITIONNELLE,
  [SANS_PONDERATION]: COURS_TOTALES,
  [INCOMPLETES]: COURS_TOTALES,
  [INCOMPATIBILITE]: COURS_INDEPENDANCE,
  [SANS_CALCUL]: COURS_INDEPENDANCE,
};

const ILLUSTRATIONS = [
  ['M6', 'ruisseaux-qui-se-partagent.webp', 'Les ruisseaux qui se partagent'],
  ['M8', 'piece-et-meteo.webp', 'La pièce et la météo'],
] as const;

export const COURS_B2_09 = moteur.coursB2(
  [ACTE_1, ACTE_2, ACTE_3, ACTE_4, ACTE_5],
  REMEDIATIONS,
  moteur.mediasSansNombre(
    IMAGES_DU_B2_09,
    ILLUSTRATIONS,
    GRAVURE_DE_L_ACCROCHE,
  ),
  {
    slug: 'b2-09-probabilites-conditionnelles',
    titre: 'Probabilités conditionnelles',
    gabarit: 'v4',
    concepts: [...CONCEPTS_DU_COURS],
  },
);
