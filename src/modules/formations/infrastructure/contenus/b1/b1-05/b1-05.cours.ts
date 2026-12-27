import { implique } from '../../../../../../common/domain/logique/implique';
import type { ContenuDeCours } from '../../../../domain/cours/stockage/CoursStocke';
import { DONNEES_FICTIVES } from '../b1-01/b1-01.donnees';
import { ACTE_5 } from './b1-05.acte-5';
import {
  BORNE,
  CLIENTS,
  COMPARAISON,
  CONCEPTS_DU_COURS,
  CONTRE_EXEMPLES,
  ET_PAR_OU,
  FEUILLE_DES_CONTROLES,
  FORMULE_DE_LA_REMISE,
  FORMULE_DU_PORT,
  FRAIS_DE_PORT,
  HORS_EQUIVALENCE,
  IL_EXISTE_GARDE,
  LIVRAISONS_ADDITIONNEES,
  LIVRAISONS_EXCLUSIVES,
  LIVRAISONS_OFFERTES,
  NON_FIDELES,
  ORDRE,
  OU_COMPTE_DEUX_FOIS,
  OU_EXCLUSIF,
  PLANNING_DES_SOIREES,
  POUR_TOUT_EN_AUCUN,
  PREMISSE_FAUSSE,
  RECIPROQUE,
  RENVOI_AU_FICHIER_DES_CLIENTS,
  SANS_MORGAN,
  SEUIL_DE_LA_LIVRAISON,
  SEUIL_DE_LA_REMISE,
  SOIREES_A_LA_BORNE,
  SOIREES_A_UN_ANIMATEUR,
  SOIREES_EN_DEFAUT,
  TAUX_DE_LA_REMISE,
  ouiNon,
} from './b1-05.donnees';
import * as moteur from '../../briques';
import { GRAVURE_DE_BOOLE as GRAVURE_DE_L_ACCROCHE } from '../../gravures';

const DOSSIER_DES_IMAGES = '/assets/cours/b1-05/v1';
const pourComprendre = moteur.pourComprendreDans(DOSSIER_DES_IMAGES);

const MISSION = 'B1-05-A1-02-MISSION';
const COURS_LIRE = 'B1-05-A2-03-COURS';
const COURS_NIER = 'B1-05-A3-04-COURS';
const COURS_CONTROLER = 'B1-05-A4-03-COURS';

const lettre = (valeur: boolean): string => (valeur ? 'V' : 'F');
const enClients = (nombre: number): string => `${nombre} clients`;

const COMBINAISONS = [
  [true, true],
  [true, false],
  [false, true],
  [false, false],
] as const;

const REGLE_DE_LA_REMISE = `Remise de ${TAUX_DE_LA_REMISE} % du panier si le client est fidèle et si son panier atteint ${SEUIL_DE_LA_REMISE} €.`;
const REGLE_DE_LA_LIVRAISON = `Livraison offerte si le panier atteint ${SEUIL_DE_LA_LIVRAISON} € ou si le client est abonné au club.`;
const REGLE_DU_CONTROLE =
  '« Si un client est abonné au club, alors sa livraison est offerte. »';

const RENVOI_AUX_REGLES = {
  renvoi: MISSION,
  cadrageDuRenvoi: { extrait: { champs: ['situation' as const] } },
};

const ACTE_1: moteur.Acte = [
  moteur.ecranV2(
    {
      screenId: 'B1-05-A1-01-ACCROCHE',
      titre: 'Logique : conditions et contrôles',
      diffusion: 'catalogue',
      dureeMinutes: 1,
      concepts: ['proposition', 'connecteur'],
      notes: moteur.puces(
        'Écrire au tableau l’adresse et le code de séance.',
        'Annoncer le chemin de chaque notion : on essaie, on comprend, on refait sur un cas neuf.',
        'Annoncer les deux pauses de 15 minutes, après l’acte 2 et après l’acte 3.',
        'Raconter : en 1854, George Boole écrit les lois de la pensée comme des calculs, avec des vrais et des faux. Chaque formule SI d’un tableur en descend.',
      ),
    },
    'hero',
    {
      title: 'Logique : conditions et contrôles',
      subtitle:
        'Qui a droit à la remise ? Qui paie sa livraison ? Quelle ligne du fichier contredit la règle ?',
      bgImage: GRAVURE_DE_L_ACCROCHE.chemins[0],
      bgImageAlt:
        'Page de titre de l’ouvrage de George Boole, An Investigation of the Laws of Thought, 1854',
    },
  ),
  {
    screenId: MISSION,
    titre: 'Votre mission : une règle mal écrite',
    diffusion: 'seance',
    brique: 'fp-pro',
    dureeMinutes: 6,
    concepts: ['connecteur', 'proposition'],
    notes: moteur.puces(
      'Lecture à voix haute (1 min), 4 min d’écriture individuelle, 1 min de mise en commun au pupitre.',
      'Faire souligner « et », « ou », « si… alors » dans les règles.',
      'Question 3 : ne pas trancher, c’est la première notion.',
      'Papier : trois lignes d’écriture dans le livret.',
    ),
    proprietes: {
      metier:
        'Alternant·e assistant·e de gestion — Partie Libre (boutiques-bars à jeux, 40 salariés, Nantes)',
      situation: [
        'Mardi, 10 h. Inès Marchal, la gérante, relit les règles de la boutique en ligne.',
        REGLE_DE_LA_REMISE,
        REGLE_DE_LA_LIVRAISON,
        `Contrôle : ${REGLE_DU_CONTROLE}`,
        `Théo a saisi la remise ainsi : « fidèle ou panier ≥ ${SEUIL_DE_LA_REMISE} € ». Des clients jamais venus l’ont obtenue.`,
        DONNEES_FICTIVES,
      ].join('\n'),
      geste: null,
      consequence: null,
      questionsLibres: [
        {
          id: 'b1-05-a1-mission:remise',
          question:
            'Quel client, jamais venu, a pu obtenir la remise avec la règle de Théo ?',
          placeholder: 'Un client qui…',
        },
        {
          id: 'b1-05-a1-mission:livraison',
          question: 'Quels clients paient leur livraison ?',
          placeholder: 'Ceux qui…',
        },
        {
          id: 'b1-05-a1-mission:controle',
          question:
            'Un client non abonné paie sa livraison : le contrôle est-il contredit ?',
          placeholder: 'Je pense que…',
        },
      ],
    },
  },
];

const ACTE_2: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-05-A2-01-QUESTION',
      titre: 'Vote : « ou » et « si… alors »',
      dureeMinutes: 4,
      concepts: ['connecteur'],
      notes: moteur.puces(
        'Correction de « Oui » : il remplit les deux conditions, « ou » l’accepte.',
        'Correction de « Rien de sûr » : il peut être annulé pour une autre raison.',
      ),
    },
    [
      moteur.vote(
        'b1-05-a2-vote-ou',
        'connecteur',
        false,
        '« Le stage est ouvert aux étudiants de BTS ou aux alternants. » Yanis est en BTS et en alternance. Peut-il s’inscrire ?',
        'Oui',
        [
          ['Non', OU_EXCLUSIF],
          ['On ne peut pas savoir', OU_EXCLUSIF],
        ],
      ),
      moteur.vote(
        'b1-05-a2-vote-si-alors',
        'connecteur',
        false,
        '« S’il pleut, le tournoi en plein air est annulé. » Le tournoi est annulé. Que sait-on du temps qu’il fait ?',
        'Rien de sûr',
        [
          ['Il pleut', RECIPROQUE],
          ['Il ne pleut pas', RECIPROQUE],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-05-A2-02-GROUPES',
      titre: 'Deux conditions, quatre groupes de clients',
      concepts: ['connecteur', 'proposition'],
    },
    'effectifs',
    {
      title: 'Deux conditions, quatre groupes de clients',
      subtitle:
        'Boutique d’Angers. P : « a acheté trois jeux ». Q : « s’est inscrit à la lettre ».',
      groups: [
        {
          label: 'P et Q',
          size: 6,
          marked: { label: 'P ou Q', size: 6 },
        },
        {
          label: 'P sans Q',
          size: 5,
          marked: { label: 'P ou Q', size: 5 },
        },
        {
          label: 'Q sans P',
          size: 7,
          marked: { label: 'P ou Q', size: 7 },
        },
        {
          label: 'Ni P ni Q',
          size: 9,
          marked: { label: 'P ou Q', size: 0 },
        },
      ],
      reading:
        '« P et Q » ne garde que le premier groupe. « P ou Q » garde les trois premiers.',
      source: 'Exemple de cours, données fictives.',
      description:
        'Vingt-sept points, un par client, en quatre groupes : six vérifient P et Q, cinq P sans Q, sept Q sans P, neuf ni l’une ni l’autre. Les points des trois premiers groupes sont marqués : ils vérifient « P ou Q ».',
    },
    'Question : « Où sont ceux qui remplissent les deux conditions ? » Dans le « et », et aussi dans le « ou ».',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_LIRE,
      titre: 'Cours : et, ou, si… alors',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['connecteur', 'proposition'],
      notes: moteur.puces(
        'Faire redire avec le schéma : « ou » accepte aussi ceux qui remplissent les deux.',
      ),
    },
    'lesson',
    {
      title: 'Et, ou, si… alors',
      blocks: [
        {
          kind: 'definition',
          title: 'Et, ou',
          text: 'Une proposition est vraie ou fausse. « Ou » accepte les deux à la fois : pour compter, on les retire une fois.',
          formula:
            'P et Q : vraie si P et Q sont vraies\nP ou Q : fausse si P et Q sont fausses\nnombre de (P ou Q) = nombre de P + nombre de Q − nombre de (P et Q)',
        },
        {
          kind: 'property',
          title: 'Si P alors Q',
          text: 'Un seul cas faux. Si P est fausse, rien n’est contredit. Q vraie ne prouve pas P.',
          formula:
            'P ⇒ Q : fausse seulement si P vraie et Q fausse\nP ⇔ Q, « P si et seulement si Q » : (P ⇒ Q) et (Q ⇒ P)',
        },
        {
          kind: 'property',
          title: 'La borne',
          text: '« Atteint a » comprend a.',
          formula: 'x ≥ a : a compris\nx > a : a exclu',
        },
      ],
    },
  ),
  moteur.ecranV2(
    {
      screenId: 'B1-05-A2-04-TABLES-DE-VERITE',
      titre: 'Les tables de vérité des cinq connecteurs',
      diffusion: 'seance',
      dureeMinutes: 1,
      concepts: ['connecteur'],
      notes: moteur.puces(
        'Faire lire la seule ligne fausse de P ⇒ Q, puis la ligne où « ou » accepte les deux.',
      ),
    },
    'table',
    {
      title: 'Les tables de vérité des cinq connecteurs',
      subtitle: 'V : vraie · F : fausse. Une ligne par combinaison de P et Q.',
      columns: [
        { key: 'p', label: 'P' },
        { key: 'q', label: 'Q' },
        { key: 'nonP', label: 'non P' },
        { key: 'et', label: 'P et Q' },
        { key: 'ou', label: 'P ou Q' },
        { key: 'implique', label: 'P ⇒ Q' },
        { key: 'equivaut', label: 'P ⇔ Q' },
      ],
      rows: COMBINAISONS.map(([p, q]) => ({
        p: lettre(p),
        q: lettre(q),
        nonP: lettre(!p),
        et: lettre(p && q),
        ou: lettre(p || q),
        implique: lettre(implique(p, q)),
        equivaut: lettre(p === q),
      })),
      note: 'P ⇒ Q n’est fausse qu’à la deuxième ligne : P vraie et Q fausse.',
    },
  ),
  moteur.corrigeEtapeParEtape(
    {
      screenId: 'B1-05-A2-05-EXEMPLE',
      titre: 'Exemple guidé : la carte cadeau d’Angers',
      diffusion: 'seance',
      brique: 'fp-worked',
      dureeMinutes: 4,
      concepts: ['connecteur', 'proposition'],
      notes: '',
      proprietes: {
        modalite: 'solo',
        exemple: {
          id: 'b1-05-a2-exemple-angers',
          enonce:
            'Angers offre une carte cadeau si le client a acheté trois jeux (P) et s’est inscrit à la lettre (Q). 11 clients vérifient P, 13 vérifient Q, 6 les deux. Contrôle affiché : « si un client a une carte cadeau, alors il a acheté trois jeux ».',
          etapes: [
            {
              id: 'et',
              intitule: 'Lire « et »',
              raisonnement:
                'Trois jeux sans inscription : P vraie, Q fausse, « P et Q » fausse. Pas de carte.',
              invite:
                'Un client achète trois jeux sans s’inscrire : a-t-il la carte ?',
            },
            {
              id: 'ou',
              intitule: 'Compter « ou »',
              raisonnement:
                '11 + 13 − 6 = 18 : les 6 clients qui font les deux étaient comptés deux fois.',
              invite: 'Avec « P ou Q », combien de clients auraient la carte ?',
            },
            {
              id: 'controle',
              intitule: 'Tester le contrôle',
              raisonnement:
                'La condition « a une carte » est fausse : rien n’est contredit.',
              invite:
                'Un client sans carte n’a acheté qu’un jeu : contredit-il le contrôle ?',
            },
            {
              id: 'reciproque',
              intitule: 'Se méfier de la réciproque',
              raisonnement:
                'Non : il faut aussi l’inscription. Le contrôle va de la carte vers les jeux, pas l’inverse.',
              invite: 'Trois jeux achetés donnent-ils toujours une carte ?',
            },
          ],
        },
        etayage: 0,
      },
    },
    {
      minutes: 2,
      notes: [
        'S’arrêter sur le contrôle (étape 3) : montrer sa ligne dans la table de vérité.',
      ],
    },
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-05-A2-06-EXERCICE',
      titre: 'Exercice 1 — Les règles de la boutique en ligne',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 7,
      concepts: ['connecteur', 'proposition'],
      notes: moteur.puces(
        'Faire écrire chaque règle avec ses lettres P et Q avant de répondre.',
        'Papier : exercice 1 du livret.',
      ),
      proprietes: {
        ...RENVOI_AUX_REGLES,
        intitule: 'Exercice 1 — Les règles de la boutique en ligne',
        consigne: `${REGLE_DE_LA_REMISE} ${REGLE_DE_LA_LIVRAISON} Contrôle : ${REGLE_DU_CONTROLE}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b1-05-a2-remise',
            'proposition',
            true,
            `Chloé est fidèle, panier de ${SEUIL_DE_LA_REMISE} €. Hugo est fidèle, panier de 49 €. Bilal n’est pas fidèle, panier de 85 €. Qui a la remise ?`,
            'Chloé seulement',
            [
              ['Aucun des trois', BORNE],
              ['Les trois', ET_PAR_OU],
            ],
          ),
          moteur.vote(
            'b1-05-a2-livraison',
            'connecteur',
            true,
            `Farid est abonné, panier de 64 €. Paul n’est pas abonné, panier de ${SEUIL_DE_LA_LIVRAISON} €. Emma n’est pas abonnée, panier de 45 €. Qui a la livraison offerte ?`,
            'Farid et Paul',
            [
              ['Paul seulement', OU_EXCLUSIF],
              ['Farid seulement', BORNE],
            ],
          ),
          moteur.vote(
            'b1-05-a2-contredire',
            'connecteur',
            true,
            'Quel client contredit la règle du contrôle ?',
            'Un abonné qui paie sa livraison',
            [
              ['Un non-abonné qui paie sa livraison', PREMISSE_FAUSSE],
              ['Un non-abonné dont la livraison est offerte', RECIPROQUE],
            ],
          ),
          moteur.vote(
            'b1-05-a2-equivalence',
            'connecteur',
            true,
            'A : la règle du contrôle. B : « la livraison est offerte si et seulement si le client est abonné ». Ana n’est pas abonnée et sa livraison est offerte. Quelle phrase contredit-elle ?',
            'B seulement',
            [
              ['A et B', RECIPROQUE],
              ['A seulement', PREMISSE_FAUSSE],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b1-05-a2-remise',
        `Chloé remplit les deux conditions : ${SEUIL_DE_LA_REMISE} € atteint le seuil. Il manque 1 € à Hugo, la fidélité à Bilal ; avec « ou », tous l’auraient.`,
      ],
      [
        'b1-05-a2-livraison',
        `Farid remplit les deux conditions, « ou » l’accepte. Paul atteint ${SEUIL_DE_LA_LIVRAISON} € pile. Emma n’en remplit aucune.`,
      ],
      [
        'b1-05-a2-contredire',
        'P : « abonné ». Q : « livraison offerte ». Seul « P vraie et Q fausse » contredit. Un non-abonné rend P fausse : il ne contredit rien.',
      ],
      [
        'b1-05-a2-equivalence',
        'A ne parle que des abonnés : Ana ne la contredit pas. B affirme aussi la réciproque, « livraison offerte ⇒ abonné », et Ana la rend fausse.',
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-05-A2-07-CAS-NEUF',
      titre: 'Cas neuf : le tournoi du Mans',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 6,
      concepts: ['connecteur', 'proposition'],
      notes: moteur.puces(
        'Papier : cas neuf 1 du livret.',
        'Transition : « On sait lire une règle. Comment écrire son contraire ? »',
      ),
      proprietes: {
        intitule: 'Cas neuf : le tournoi du Mans',
        consigne: `Pour entrer, il faut avoir 16 ans ou plus et présenter un billet. Affiché à l’entrée : « si un joueur abandonne, alors sa table est rejouée ». ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b1-05-a2-neuf-entree',
            'proposition',
            true,
            'Sofia a 16 ans et un billet. Karim a 17 ans et pas de billet. Jules a 15 ans et un billet. Qui entre ?',
            'Sofia seulement',
            [
              ['Aucun des trois', BORNE],
              ['Les trois', ET_PAR_OU],
            ],
          ),
          moteur.vote(
            'b1-05-a2-neuf-rejouee',
            'connecteur',
            true,
            'La table de Sofia est rejouée. Que sait-on de façon sûre ?',
            'Rien sur les abandons',
            [
              ['Un joueur de la table a abandonné', RECIPROQUE],
              ['Aucun joueur de la table n’a abandonné', RECIPROQUE],
            ],
          ),
          moteur.numerique(
            'b1-05-a2-neuf-compter',
            'connecteur',
            '12 joueurs sont membres du club, 9 sont mineurs, 4 sont les deux. Combien sont membres ou mineurs ?',
            'joueurs',
            17,
            moteur.TOLERANCE_NULLE,
            '17 joueurs',
            [
              [21, OU_COMPTE_DEUX_FOIS],
              [13, OU_EXCLUSIF],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b1-05-a2-neuf-entree',
        'Sofia a 16 ans, la borne est comprise, et un billet. Karim et Jules ne remplissent qu’une condition sur deux.',
      ],
      [
        'b1-05-a2-neuf-rejouee',
        'L’affiche va de l’abandon vers la table rejouée. Une table peut être rejouée pour une autre raison.',
      ],
      [
        'b1-05-a2-neuf-compter',
        '12 + 9 − 4 = 17. Sans retirer les 4, on les compte deux fois ; les retirer deux fois ferait du « ou » un choix exclusif.',
      ],
    ],
  ),
];

const ACTE_3: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-05-A3-01-QUESTION',
      titre: 'Vote : le contraire d’une règle',
      dureeMinutes: 4,
      concepts: ['negation'],
      notes: moteur.puces(
        'Correction de « plus petit que 100 € » : 100 € vérifie déjà la phrase de départ.',
        'Deuxième question : ne pas trancher, l’image suivante répond.',
      ),
    },
    [
      moteur.vote(
        'b1-05-a3-vote-borne',
        'negation',
        false,
        'Quel est le contraire de « le panier atteint 100 € » ?',
        'Le panier est plus petit que 100 €',
        [
          ['Le panier est de 100 € au plus', COMPARAISON],
          ['Le panier dépasse 100 €', COMPARAISON],
        ],
      ),
      moteur.vote(
        'b1-05-a3-vote-karting',
        'negation',
        false,
        '« Pour rouler, il faut un billet et un casque. » Qui reste dehors ?',
        'Ceux à qui il manque au moins un des deux',
        [
          ['Ceux à qui il manque les deux', SANS_MORGAN],
          ['Ceux à qui il manque le billet', SANS_MORGAN],
        ],
      ),
    ],
  ),
  pourComprendre(
    {
      screenId: 'B1-05-A3-02-ENFANT-PORTILLON',
      titre: 'Le billet et le casque',
      concepts: ['negation'],
    },
    {
      fichier: 'portillon-casque.webp',
      imageAlt:
        'Dessin : l’entrée d’un karting pour enfants fermée par un portillon ; un enfant avec billet et casque entre ; trois enfants refusés attendent : un avec billet sans casque, un avec casque sans billet, un sans rien.',
      regle:
        'le contraire de « P et Q » est « non P ou non Q » ; le contraire de « P ou Q » est « non P et non Q ». Ce sont les lois de Morgan.',
    },
    'Question : « Faut-il n’avoir ni billet ni casque pour rester dehors ? » Non : un seul manque suffit.',
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-05-A3-03-KARTING',
      titre: 'Qui reste dehors ?',
      concepts: ['negation', 'connecteur'],
    },
    'effectifs',
    {
      title: 'Qui reste dehors ?',
      subtitle: 'Un samedi au karting. Règle : un billet et un casque.',
      groups: [
        {
          label: 'Billet et casque',
          size: 8,
          marked: { label: 'Dehors', size: 0 },
        },
        {
          label: 'Billet seul',
          size: 5,
          marked: { label: 'Dehors', size: 5 },
        },
        {
          label: 'Casque seul',
          size: 4,
          marked: { label: 'Dehors', size: 4 },
        },
        {
          label: 'Ni billet ni casque',
          size: 3,
          marked: { label: 'Dehors', size: 3 },
        },
      ],
      reading:
        'Restent dehors 12 sur 20 : pas de billet ou pas de casque. « Ni billet ni casque » n’en montre que 3.',
      source: 'Exemple de cours, données fictives.',
      description:
        'Vingt points, un par enfant, en quatre groupes : huit ont billet et casque, cinq le billet seul, quatre le casque seul, trois n’ont rien. Les douze points des trois derniers groupes sont marqués : ils restent dehors.',
    },
    'Question : « Quel petit mot relie les raisons de rester dehors ? » « Ou ».',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_NIER,
      titre: 'Cours : écrire le contraire',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['negation', 'proposition', 'tableur'],
      notes: moteur.puces(
        'Faire redire le geste : nier chaque condition, puis échanger le petit mot.',
      ),
    },
    'lesson',
    {
      title: 'Écrire le contraire : nier, puis échanger',
      blocks: [
        {
          kind: 'property',
          title: 'Une comparaison',
          text: 'Un prédicat P(x) est vrai ou faux selon x. Dans son contraire, la borne change de camp.',
          formula:
            'non (x ≥ a) : x < a\nnon (x > a) : x ≤ a\nnon (x = a) : x ≠ a, écrit <> au tableur',
        },
        {
          kind: 'property',
          title: 'Les lois de Morgan',
          text: 'On nie chaque condition, puis on échange « et » et « ou ».',
          formula:
            'non (P et Q) = (non P) ou (non Q)\nnon (P ou Q) = (non P) et (non Q)\nNON(ET(A;B)) = OU(NON(A);NON(B))',
        },
        {
          kind: 'method',
          title: 'Vérifier',
          text: 'Tester la borne, puis un cas où une seule condition est vraie.',
        },
      ],
    },
  ),
  moteur.corrigeEtapeParEtape(
    {
      screenId: 'B1-05-A3-05-EXEMPLE',
      titre: 'Exemple guidé : la prime des animateurs',
      diffusion: 'seance',
      brique: 'fp-worked',
      dureeMinutes: 4,
      concepts: ['negation', 'tableur'],
      notes: '',
      proprietes: {
        modalite: 'solo',
        exemple: {
          id: 'b1-05-a3-exemple-prime',
          enonce:
            'Les animateurs touchent une prime s’ils animent au moins 25 soirées dans le trimestre ou si leur note des clients atteint 4 sur 5. Soirées en B2, note en C2.',
          etapes: [
            {
              id: 'propositions',
              intitule: 'Les deux prédicats',
              raisonnement:
                'P(s) : « s ≥ 25 », s le nombre de soirées. Q(n) : « n ≥ 4 », n la note. Prime si « P ou Q ».',
              invite: 'Quelles sont les deux conditions ?',
            },
            {
              id: 'negations',
              intitule: 'Nier chaque condition',
              raisonnement:
                'non P : « s < 25 ». non Q : « n < 4 ». À 25 soirées pile, la prime est acquise.',
              invite: 'Quel est le contraire de chaque condition ?',
            },
            {
              id: 'morgan',
              intitule: 'Échanger le connecteur',
              raisonnement:
                'Pas de prime si « s < 25 et n < 4 » : il manque les deux.',
              invite: 'Quand un animateur n’a-t-il pas de prime ?',
            },
            {
              id: 'tableur',
              intitule: 'Au tableur',
              raisonnement:
                '=SI(ET(B2<25;C2<4);"sans prime";"prime") donne le même résultat que =SI(NON(OU(B2>=25;C2>=4));"sans prime";"prime").',
              invite: 'Quelle formule avec ET, sans NON ?',
            },
          ],
        },
        etayage: 0,
      },
    },
    {
      minutes: 2,
      notes: ['S’arrêter sur l’échange du connecteur (étape 3).'],
    },
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-05-A3-06-EXERCICE',
      titre: 'Exercice 2 — Le contraire des règles',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 6,
      concepts: ['negation', 'connecteur'],
      notes: moteur.puces(
        'Faire écrire chaque règle avec P et Q avant de la nier.',
        'Papier : exercice 2 du livret.',
      ),
      proprietes: {
        ...RENVOI_AUX_REGLES,
        intitule: 'Exercice 2 — Le contraire des règles',
        consigne: `${REGLE_DE_LA_REMISE} ${REGLE_DE_LA_LIVRAISON} Pour chaque question, choisissez le contraire exact.`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b1-05-a3-contraire-livraison',
            'negation',
            true,
            `Quels clients paient leur livraison ? C’est le contraire de « panier ≥ ${SEUIL_DE_LA_LIVRAISON} € ou abonné ».`,
            `« Panier < ${SEUIL_DE_LA_LIVRAISON} € et non abonné »`,
            [
              [
                `« Panier < ${SEUIL_DE_LA_LIVRAISON} € ou non abonné »`,
                SANS_MORGAN,
              ],
              [
                `« Panier ≤ ${SEUIL_DE_LA_LIVRAISON} € et non abonné »`,
                COMPARAISON,
              ],
            ],
          ),
          moteur.vote(
            'b1-05-a3-contraire-remise',
            'negation',
            true,
            `Quel est le contraire de « fidèle et panier ≥ ${SEUIL_DE_LA_REMISE} € » ?`,
            `« Non fidèle ou panier < ${SEUIL_DE_LA_REMISE} € »`,
            [
              [
                `« Non fidèle et panier < ${SEUIL_DE_LA_REMISE} € »`,
                SANS_MORGAN,
              ],
              [
                `« Non fidèle ou panier ≤ ${SEUIL_DE_LA_REMISE} € »`,
                COMPARAISON,
              ],
            ],
          ),
          moteur.vote(
            'b1-05-a3-predicat',
            'negation',
            true,
            'P(p) : « le panier p dépasse 30 € », c’est-à-dire p > 30. Quelle est sa négation ?',
            '« p ≤ 30 »',
            [
              ['« p < 30 »', COMPARAISON],
              ['« p ≥ 30 »', COMPARAISON],
            ],
          ),
          moteur.vote(
            'b1-05-a3-non-et-tableur',
            'negation',
            true,
            'Un jeu se prête si sa boîte est complète (D2) et s’il en reste au moins 3 (E2). Quelle formule équivaut à =NON(ET(D2="oui";E2>=3)) ?',
            '=OU(D2<>"oui";E2<3)',
            [
              ['=ET(D2<>"oui";E2<3)', SANS_MORGAN],
              ['=OU(D2<>"oui";E2<=3)', COMPARAISON],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b1-05-a3-contraire-livraison',
        `Morgan : non (P ou Q) = non P et non Q. Un abonné à 30 € ne paie pas : « ou » le ferait payer à tort. À ${SEUIL_DE_LA_LIVRAISON} € pile, la livraison est offerte.`,
      ],
      [
        'b1-05-a3-contraire-remise',
        `Morgan : non (P et Q) = non P ou non Q. Un seul manque suffit à perdre la remise. À ${SEUIL_DE_LA_REMISE} € pile, un fidèle l’a.`,
      ],
      [
        'b1-05-a3-predicat',
        'À 30 €, « p > 30 » est fausse : son contraire doit donc accepter 30.',
      ],
      [
        'b1-05-a3-non-et-tableur',
        'NON(ET(A;B)) = OU(NON(A);NON(B)). Le contraire de D2="oui" s’écrit D2<>"oui", celui de >= s’écrit <.',
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-05-A3-07-TABLEUR',
      titre: FEUILLE_DES_CONTROLES.plan.intitule,
      diffusion: 'seance',
      brique: 'fp-sheet',
      dureeMinutes: 8,
      concepts: ['tableur', 'connecteur', 'negation'],
      notes: moteur.puces(
        'Faire écrire la condition de F2 sur papier, avec Morgan, avant de la taper.',
        'Erreurs à chercher : OU à la place de ET ; > à la place de >= ; textes sans guillemets.',
        'Papier : formules écrites sur la copie avec la grille des cellules.',
      ),
      proprietes: {
        modalite: 'solo',
        plan: FEUILLE_DES_CONTROLES.plan,
        questions: [
          moteur.questionDeFeuille(
            FEUILLE_DES_CONTROLES.plan,
            FEUILLE_DES_CONTROLES.attendus,
            'connecteur',
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'E2 à E7',
        `${FORMULE_DE_LA_REMISE}, recopiée vers le bas : la remise exige les deux conditions, ${SEUIL_DE_LA_REMISE} € compris.`,
      ],
      [
        'F2 à F7',
        `${FORMULE_DU_PORT}, recopiée vers le bas : le contraire de « panier ≥ ${SEUIL_DE_LA_LIVRAISON} € ou abonné », par Morgan. ${FRAIS_DE_PORT} € de port s’ajoutent au panier remisé seulement si les deux manquent.`,
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-05-A3-08-CAS-NEUF',
      titre: 'Cas neuf : la salle et la boisson de Tours',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 6,
      concepts: ['negation', 'tableur'],
      notes: moteur.puces(
        'Papier : cas neuf 2 du livret.',
        'Transition : « Une règle vaut pour chaque client. Comment la contrôler sur tout un fichier ? »',
      ),
      proprietes: {
        intitule: 'Cas neuf : la salle et la boisson de Tours',
        consigne: `À Tours, la salle est prêtée aux groupes d’au moins 8 joueurs qui ont réservé. La boisson est offerte aux porteurs de la carte ou aux moins de 12 ans. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b1-05-a3-neuf-salle',
            'negation',
            true,
            'Quels groupes n’ont pas la salle ?',
            '« Moins de 8 joueurs ou pas de réservation »',
            [
              ['« Moins de 8 joueurs et pas de réservation »', SANS_MORGAN],
              ['« 8 joueurs au plus ou pas de réservation »', COMPARAISON],
            ],
          ),
          moteur.vote(
            'b1-05-a3-neuf-boisson',
            'negation',
            true,
            'Carte en B2 (« oui » ou « non »), âge en C2. Quelle formule repère ceux qui paient leur boisson ?',
            '=ET(B2<>"oui";C2>=12)',
            [
              ['=OU(B2<>"oui";C2>=12)', SANS_MORGAN],
              ['=ET(B2<>"oui";C2>12)', COMPARAISON],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b1-05-a3-neuf-salle',
        'La règle est « P et Q » : un seul manque suffit pour ne pas avoir la salle. Un groupe de 8 joueurs qui a réservé l’obtient.',
      ],
      [
        'b1-05-a3-neuf-boisson',
        'La règle est « P ou Q » : pour payer, il faut n’avoir ni la carte ni moins de 12 ans. À 12 ans pile, on n’a plus « moins de 12 ans » : on paie.',
      ],
    ],
  ),
];

const ACTE_4: moteur.Acte = [
  moteur.voteQuiOuvre(
    {
      screenId: 'B1-05-A4-01-QUESTION',
      titre: 'Vote : tous, au moins un',
      dureeMinutes: 4,
      concepts: ['quantificateur'],
      notes: moteur.puces(
        'Correction de « Un seul » : une exception suffit.',
        'Correction de « Aucune table n’est sans animateur » : la phrase ne dit pas si c’est le même.',
      ),
    },
    [
      moteur.vote(
        'b1-05-a4-vote-tous',
        'quantificateur',
        false,
        '« Tous les jeux du rayon sont en stock. » Combien de jeux en rupture faut-il trouver, au minimum, pour la contredire ?',
        'Un seul',
        [
          ['Tous ceux du rayon', POUR_TOUT_EN_AUCUN],
          ['Plus de la moitié du rayon', POUR_TOUT_EN_AUCUN],
        ],
      ),
      moteur.vote(
        'b1-05-a4-vote-ordre',
        'quantificateur',
        false,
        '« Chaque table a un animateur. » Que sait-on de façon sûre ?',
        'Aucune table n’est sans animateur',
        [
          ['Un même animateur s’occupe de toutes les tables', ORDRE],
          ['Chaque table a un animateur différent', ORDRE],
        ],
      ),
    ],
  ),
  moteur.ecranDeSchema(
    {
      screenId: 'B1-05-A4-02-VITRINE',
      titre: 'Un seul jeu manque',
      concepts: ['quantificateur'],
    },
    'effectifs',
    {
      title: 'Un seul jeu manque',
      subtitle: 'La vitrine de Nantes, trois rayons.',
      groups: [
        {
          label: 'Stratégie',
          size: 9,
          marked: { label: 'En stock', size: 9 },
        },
        {
          label: 'Cartes',
          size: 7,
          marked: { label: 'En stock', size: 6 },
        },
        {
          label: 'Ambiance',
          size: 8,
          marked: { label: 'En stock', size: 8 },
        },
      ],
      reading:
        '« Tous les jeux sont en stock » est fausse : il en manque un aux cartes. « Aucun jeu n’est en stock » est fausse aussi.',
      source: 'Exemple de cours, données fictives.',
      description:
        'Vingt-quatre points, un par jeu, en trois rayons : neuf jeux de stratégie, tous en stock ; sept jeux de cartes, dont six en stock ; huit jeux d’ambiance, tous en stock.',
    },
    'Question : « Le contraire de « tous », est-ce « aucun » ? » Non : « au moins un ne l’est pas ».',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_CONTROLER,
      titre: 'Cours : pour tout, il existe',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['quantificateur', 'negation'],
      notes: moteur.puces(
        'Lire les symboles à voix haute : ∀ « pour tout », ∃ « il existe ».',
        'L’ordre : une clé par casier, ou un passe-partout pour tous.',
      ),
    },
    'lesson',
    {
      title: 'Pour tout, il existe',
      blocks: [
        {
          kind: 'definition',
          title: 'Contredire, prouver',
          text: 'Un seul contre-exemple contredit « pour tout » (∀). Un seul cas prouve « il existe » (∃).',
          formula:
            'non (∀x, P(x)) : ∃x, non P(x)\nnon (∃x, P(x)) : ∀x, non P(x)',
        },
        {
          kind: 'property',
          title: 'L’ordre compte',
          text: '« Pour tout x, il existe y » : y peut changer avec x. « Il existe y pour tout x » : le même y pour tous.',
          formula: '(∃y, ∀x, P(x ; y)) ⇒ (∀x, ∃y, P(x ; y))',
        },
      ],
    },
  ),
  moteur.corrigeEtapeParEtape(
    {
      screenId: 'B1-05-A4-04-EXEMPLE',
      titre: 'Exemple guidé : le stock du bar de Tours',
      diffusion: 'seance',
      brique: 'fp-worked',
      dureeMinutes: 4,
      concepts: ['quantificateur', 'negation'],
      notes: '',
      proprietes: {
        modalite: 'solo',
        exemple: {
          id: 'b1-05-a4-exemple-stock',
          enonce:
            'Bar de Tours, cinq jeux de la vitrine : quantités en stock 7, 0, 11, 6 et 14. Chaque jeu a un fournisseur.',
          etapes: [
            {
              id: 'pour-tout',
              intitule: '« Tous » ?',
              raisonnement:
                'Le deuxième jeu, à 0, est un contre-exemple : la phrase est fausse.',
              invite: '« Tous les jeux sont en stock » : vraie ou fausse ?',
            },
            {
              id: 'negation-pour-tout',
              intitule: 'Le contraire de « tous »',
              raisonnement:
                '« Au moins un jeu n’est pas en stock », et non « aucun jeu n’est en stock ».',
              invite:
                'Quel est le contraire de « tous les jeux sont en stock » ?',
            },
            {
              id: 'negation-il-existe',
              intitule: 'Le contraire de « il existe »',
              raisonnement:
                '« Il existe un jeu à plus de 12 exemplaires » est vraie : le dernier en a 14. Son contraire : « tous les jeux ont 12 exemplaires au plus ».',
              invite:
                'Existe-t-il un jeu à plus de 12 exemplaires ? Quel est le contraire de cette phrase ?',
            },
            {
              id: 'ordre',
              intitule: 'L’ordre',
              raisonnement:
                '« Chaque jeu a un fournisseur » est vraie. « Un fournisseur livre tous les jeux » ne l’est pas forcément.',
              invite:
                'Un même fournisseur livre-t-il forcément tous les jeux ?',
            },
          ],
        },
        etayage: 0,
      },
    },
    {
      minutes: 2,
      notes: ['S’arrêter sur le contraire de « tous » (étape 2).'],
    },
  ),
  moteur.ecranV2(
    {
      screenId: RENVOI_AU_FICHIER_DES_CLIENTS,
      titre: 'Le fichier des clients de la boutique en ligne',
      diffusion: 'seance',
      dureeMinutes: 1,
      concepts: ['proposition'],
      notes: moteur.puces(
        'Faire lire une ligne à voix haute, sans rien compter.',
      ),
    },
    'table',
    {
      title: 'Le fichier des clients de la boutique en ligne',
      subtitle: 'Huit clients de la semaine, avec leur dernier panier.',
      columns: [
        { key: 'client', label: 'Client' },
        { key: 'fidele', label: 'Fidèle' },
        { key: 'panier', label: 'Panier' },
        { key: 'abonne', label: 'Abonné au club' },
      ],
      rows: CLIENTS.map((candidat) => ({
        client: candidat.nom,
        fidele: ouiNon(candidat.fidele),
        panier: `${candidat.panier} €`,
        abonne: ouiNon(candidat.abonne),
      })),
      note: DONNEES_FICTIVES,
    },
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-05-A4-06-EXERCICE',
      titre: 'Exercice 4 — Contrôler le fichier des clients',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 8,
      concepts: ['quantificateur', 'connecteur', 'negation'],
      notes: moteur.puces(
        'Faire nommer chaque client qui contredit la règle, pas seulement leur nombre.',
        'Papier : exercice 4 du livret, fichier imprimé.',
      ),
      proprietes: {
        renvoi: RENVOI_AU_FICHIER_DES_CLIENTS,
        intitule: 'Exercice 4 — Contrôler le fichier des clients',
        consigne: `Lisez le fichier des huit clients. ${REGLE_DE_LA_LIVRAISON}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-05-a4-contre-exemples',
            'connecteur',
            `Règle : « pour tout client, si son panier atteint ${SEUIL_DE_LA_REMISE} €, alors il est fidèle ». Combien de clients la contredisent ?`,
            'clients',
            CONTRE_EXEMPLES,
            moteur.TOLERANCE_NULLE,
            enClients(CONTRE_EXEMPLES),
            [
              [NON_FIDELES, PREMISSE_FAUSSE],
              [HORS_EQUIVALENCE, RECIPROQUE],
            ],
          ),
          moteur.numerique(
            'b1-05-a4-livraison',
            'connecteur',
            'Combien de clients ont la livraison offerte ?',
            'clients',
            LIVRAISONS_OFFERTES,
            moteur.TOLERANCE_NULLE,
            enClients(LIVRAISONS_OFFERTES),
            [
              [LIVRAISONS_ADDITIONNEES, OU_COMPTE_DEUX_FOIS],
              [LIVRAISONS_EXCLUSIVES, OU_EXCLUSIF],
            ],
          ),
          moteur.vote(
            'b1-05-a4-negation-tous',
            'quantificateur',
            true,
            'Théo affirme : « tous les abonnés sont fidèles ». Quel est le contraire de sa phrase ?',
            '« Au moins un abonné n’est pas fidèle »',
            [
              ['« Aucun abonné n’est fidèle »', POUR_TOUT_EN_AUCUN],
              [
                '« Plus de la moitié des abonnés ne sont pas fidèles »',
                POUR_TOUT_EN_AUCUN,
              ],
            ],
          ),
          moteur.vote(
            'b1-05-a4-negation-existe',
            'quantificateur',
            true,
            'Quel est le contraire de « il existe un client au panier d’au moins 80 € » ?',
            '« Tous les clients ont un panier de moins de 80 € »',
            [
              [
                '« Il existe un client au panier de moins de 80 € »',
                IL_EXISTE_GARDE,
              ],
              [
                '« Tous les clients ont un panier de 80 € au plus »',
                COMPARAISON,
              ],
            ],
          ),
          moteur.vote(
            'b1-05-a4-ordre',
            'quantificateur',
            true,
            `On lit les clients au panier d’au moins ${SEUIL_DE_LA_LIVRAISON} €. A : « pour chacun de ces clients, il existe une colonne, Fidèle ou Abonné, où il a “oui” ». B : « il existe une colonne, Fidèle ou Abonné, où tous ces clients ont “oui” ». Laquelle est vraie ?`,
            'A seulement',
            [
              ['A et B', ORDRE],
              ['B seulement', ORDRE],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b1-05-a4-contre-exemples',
        `Bilal et Gaël : panier d’au moins ${SEUIL_DE_LA_REMISE} € et non fidèles. Emma, non fidèle à 45 €, ne contredit rien : sa condition est fausse. David et Hugo, fidèles sous ${SEUIL_DE_LA_REMISE} €, non plus.`,
      ],
      [
        'b1-05-a4-livraison',
        `Ana, Bilal, David et Farid. Additionner les paniers d’au moins ${SEUIL_DE_LA_LIVRAISON} € et les abonnés compte Bilal et Farid deux fois.`,
      ],
      [
        'b1-05-a4-negation-tous',
        'Un seul abonné non fidèle suffit à contredire Théo : Bilal.',
      ],
      [
        'b1-05-a4-negation-existe',
        'Le contraire de « il existe » est « pour tout », avec la propriété niée : « au moins 80 € » devient « moins de 80 € ».',
      ],
      [
        'b1-05-a4-ordre',
        'A : Ana a « oui » à Fidèle, Bilal à Abonné, Farid aux deux ; la colonne peut changer. B : Bilal n’est pas fidèle et Ana n’est pas abonnée, aucune colonne ne convient aux trois.',
      ],
    ],
  ),
  moteur.corrigeSurPlace(
    {
      screenId: 'B1-05-A4-07-CAS-NEUF',
      titre: 'Cas neuf : le planning des soirées',
      diffusion: 'seance',
      brique: 'questionnaire',
      dureeMinutes: 6,
      concepts: ['quantificateur', 'connecteur'],
      notes: moteur.puces('Papier : cas neuf 3 du livret.'),
      proprietes: {
        intitule: 'Cas neuf : le planning des soirées',
        consigne: `Les soirées de la semaine à Angers — ${PLANNING_DES_SOIREES}. ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.numerique(
            'b1-05-a4-neuf-soirees',
            'connecteur',
            'Règle : « pour toute soirée, si elle dépasse 20 joueurs, alors deux animateurs sont présents ». Combien de soirées la contredisent ?',
            'soirées',
            SOIREES_EN_DEFAUT,
            moteur.TOLERANCE_NULLE,
            `${SOIREES_EN_DEFAUT} soirées`,
            [
              [SOIREES_A_UN_ANIMATEUR, PREMISSE_FAUSSE],
              [SOIREES_A_LA_BORNE, BORNE],
            ],
          ),
          moteur.vote(
            'b1-05-a4-neuf-ordre',
            'quantificateur',
            true,
            'A : « à chaque soirée, il y a un animateur ». B : « il y a un animateur présent à toutes les soirées ». Laquelle est vraie ?',
            'A seulement',
            [
              ['A et B', ORDRE],
              ['B seulement', ORDRE],
            ],
          ),
          moteur.vote(
            'b1-05-a4-neuf-negation',
            'quantificateur',
            true,
            'Quel est le contraire de « toutes les soirées ont plus de 15 joueurs » ?',
            '« Au moins une soirée a 15 joueurs ou moins »',
            [
              ['« Aucune soirée n’a plus de 15 joueurs »', POUR_TOUT_EN_AUCUN],
              ['« Au moins une soirée a moins de 15 joueurs »', COMPARAISON],
            ],
          ),
        ],
      },
    },
    moteur.CORRECTION_DE_DEUX_MINUTES,
    [
      [
        'b1-05-a4-neuf-soirees',
        'Lundi, jeudi et samedi : plus de 20 joueurs, un seul animateur. Vendredi ne contredit rien, avec 18 joueurs ; dimanche non plus, 20 ne dépasse pas 20.',
      ],
      [
        'b1-05-a4-neuf-ordre',
        'Chaque soirée a son animateur : A est vraie. Zoé manque jeudi et Malik manque lundi : personne n’est là à toutes, B est fausse.',
      ],
      [
        'b1-05-a4-neuf-negation',
        'Une seule soirée suffit à contredire « toutes ». Le contraire de « plus de 15 » accepte 15.',
      ],
    ],
  ),
];

const REMEDIATIONS: ContenuDeCours['remediations'] = {
  [OU_EXCLUSIF]: COURS_LIRE,
  [ET_PAR_OU]: COURS_LIRE,
  [OU_COMPTE_DEUX_FOIS]: COURS_LIRE,
  [BORNE]: COURS_LIRE,
  [RECIPROQUE]: COURS_LIRE,
  [PREMISSE_FAUSSE]: COURS_LIRE,
  [SANS_MORGAN]: COURS_NIER,
  [COMPARAISON]: COURS_NIER,
  [POUR_TOUT_EN_AUCUN]: COURS_CONTROLER,
  [IL_EXISTE_GARDE]: COURS_CONTROLER,
  [ORDRE]: COURS_CONTROLER,
};

const ILLUSTRATIONS = [
  ['M3', 'portillon-casque.webp', 'Le billet et le casque'],
] as const;

export const COURS_B1_05 = moteur.coursB1(
  [ACTE_1, ACTE_2, ACTE_3, ACTE_4, ACTE_5],
  REMEDIATIONS,
  moteur.mediasSansNombre(
    DOSSIER_DES_IMAGES,
    ILLUSTRATIONS,
    GRAVURE_DE_L_ACCROCHE,
  ),
  {
    slug: 'b1-05-logique-conditions',
    titre: 'Logique : conditions et contrôles',
    gabarit: 'v4',
    concepts: [...CONCEPTS_DU_COURS],
  },
);
