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
        'Deux pauses de 15 minutes : après les actes 2 et 3.',
        'Raconter : en 1854, George Boole calcule avec des vrais et des faux. Chaque formule SI en descend.',
      ),
    },
    'hero',
    {
      title: 'Logique : conditions et contrôles',
      subtitle: 'Qui a droit à la remise ? Qui paie sa livraison ?',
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
      '1 min de lecture, 4 min d’écriture, 1 min de mise en commun.',
      'Question 3 : ne pas trancher.',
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
        `Théo a saisi : « fidèle ou panier ≥ ${SEUIL_DE_LA_REMISE} € ». Des clients jamais venus ont eu la remise.`,
        DONNEES_FICTIVES,
      ].join('\n'),
      geste: null,
      consequence: null,
      questionsLibres: [
        {
          id: 'b1-05-a1-mission:remise',
          question: 'Quel client, jamais venu, a pu obtenir la remise ?',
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
        '« Oui » : il remplit les deux conditions, « ou » l’accepte.',
        '« Rien de sûr » : il peut être annulé pour une autre raison.',
      ),
    },
    [
      moteur.vote(
        'b1-05-a2-vote-ou',
        'connecteur',
        false,
        '« Stage ouvert aux étudiants de BTS ou aux alternants. » Yanis est les deux. Peut-il s’inscrire ?',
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
        '« S’il pleut, le tournoi est annulé. » Le tournoi est annulé. Pleut-il ?',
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
        'P : « a acheté trois jeux ». Q : « s’est inscrit à la lettre ».',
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
        '« P et Q » : le premier groupe. « P ou Q » : les trois premiers.',
      source: 'Données fictives.',
      description:
        'Vingt-sept points, un par client, en quatre groupes : six vérifient P et Q, cinq P sans Q, sept Q sans P, neuf ni l’une ni l’autre. Les points des trois premiers groupes sont marqués : ils vérifient « P ou Q ».',
    },
    'Question : « Où sont ceux qui remplissent les deux ? » Dans le « et », et aussi dans le « ou ».',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_LIRE,
      titre: 'Cours : et, ou, si… alors',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['connecteur', 'proposition'],
      notes: moteur.puces(
        'Faire redire : « ou » accepte aussi ceux qui remplissent les deux.',
      ),
    },
    'lesson',
    {
      title: 'Et, ou, si… alors',
      blocks: [
        {
          kind: 'definition',
          title: 'Et, ou',
          text: '« Ou » accepte les deux à la fois : on les compte une seule fois.',
          formula:
            'P et Q : vraie si P et Q sont vraies\nP ou Q : fausse si P et Q sont fausses\nnombre de (P ou Q) = nombre de P + nombre de Q − nombre de (P et Q)',
        },
        {
          kind: 'property',
          title: 'Si P alors Q',
          text: 'Un seul cas faux. Q vraie ne prouve pas P.',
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
      notes: moteur.puces('Faire lire la seule ligne fausse de P ⇒ Q.'),
    },
    'table',
    {
      title: 'Les tables de vérité des cinq connecteurs',
      subtitle: 'V : vraie · F : fausse',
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
      note: 'P ⇒ Q n’est fausse qu’à la deuxième ligne.',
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
            'Carte cadeau si le client a acheté trois jeux (P) et s’est inscrit à la lettre (Q). 11 clients vérifient P, 13 vérifient Q, 6 les deux. Contrôle : « si un client a une carte, alors il a acheté trois jeux ».',
          etapes: [
            {
              id: 'et',
              intitule: 'Lire « et »',
              raisonnement:
                'P vraie, Q fausse : « P et Q » est fausse. Pas de carte.',
              invite: 'Trois jeux, pas d’inscription : a-t-il la carte ?',
            },
            {
              id: 'ou',
              intitule: 'Compter « ou »',
              raisonnement:
                '11 + 13 − 6 = 18 : les 6 étaient comptés deux fois.',
              invite: 'Avec « P ou Q », combien auraient la carte ?',
            },
            {
              id: 'controle',
              intitule: 'Tester le contrôle',
              raisonnement:
                '« A une carte » est fausse : rien n’est contredit.',
              invite: 'Sans carte, un seul jeu : contredit-il le contrôle ?',
            },
            {
              id: 'reciproque',
              intitule: 'Se méfier de la réciproque',
              raisonnement: 'Non : il faut aussi l’inscription.',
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
        'S’arrêter sur le contrôle : montrer sa ligne dans la table de vérité.',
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
        'Faire écrire chaque règle avec P et Q.',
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
            `Chloé : fidèle, panier de ${SEUIL_DE_LA_REMISE} €. Hugo : fidèle, 49 €. Bilal : non fidèle, 85 €. Qui a la remise ?`,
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
            `Farid : abonné, panier de 64 €. Paul : non abonné, ${SEUIL_DE_LA_LIVRAISON} €. Emma : non abonnée, 45 €. Qui a la livraison offerte ?`,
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
            'A : la règle du contrôle. B : « livraison offerte si et seulement si abonné ». Ana n’est pas abonnée, sa livraison est offerte. Quelle phrase contredit-elle ?',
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
        `Chloé atteint ${SEUIL_DE_LA_REMISE} € pile. Il manque 1 € à Hugo, la fidélité à Bilal.`,
      ],
      [
        'b1-05-a2-livraison',
        `« Ou » accepte Farid, qui remplit les deux. Paul atteint ${SEUIL_DE_LA_LIVRAISON} € pile. Emma n’en remplit aucune.`,
      ],
      [
        'b1-05-a2-contredire',
        'Seul « abonné et livraison payante » contredit. Un non-abonné ne contredit rien.',
      ],
      [
        'b1-05-a2-equivalence',
        'A ne parle que des abonnés. B affirme aussi « livraison offerte ⇒ abonné » : Ana la rend fausse.',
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
        'Transition : « Comment écrire le contraire d’une règle ? »',
      ),
      proprietes: {
        intitule: 'Cas neuf : le tournoi du Mans',
        consigne: `Pour entrer : 16 ans ou plus, et un billet. Affiché : « si un joueur abandonne, alors sa table est rejouée ». ${DONNEES_FICTIVES}`,
        regime: 'focus',
        ordre: 'fixe',
        questions: [
          moteur.vote(
            'b1-05-a2-neuf-entree',
            'proposition',
            true,
            'Sofia : 16 ans, un billet. Karim : 17 ans, pas de billet. Jules : 15 ans, un billet. Qui entre ?',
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
            '12 joueurs sont membres, 9 sont mineurs, 4 sont les deux. Combien sont membres ou mineurs ?',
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
        '16 ans : la borne est comprise. Karim et Jules ne remplissent qu’une condition.',
      ],
      [
        'b1-05-a2-neuf-rejouee',
        'Une table peut être rejouée pour une autre raison.',
      ],
      [
        'b1-05-a2-neuf-compter',
        '12 + 9 − 4 = 17 : les 4 étaient comptés deux fois.',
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
        '« Plus petit que 100 € » : 100 € vérifie déjà la phrase.',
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
        'le contraire de « P et Q » est « non P ou non Q » ; le contraire de « P ou Q » est « non P et non Q » : lois de Morgan.',
    },
    'Question : « Faut-il n’avoir ni billet ni casque pour rester dehors ? » Non : un manque suffit.',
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
      subtitle: 'Règle : un billet et un casque.',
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
      reading: 'Restent dehors 12 sur 20 : pas de billet ou pas de casque.',
      source: 'Données fictives.',
      description:
        'Vingt points, un par enfant, en quatre groupes : huit ont billet et casque, cinq le billet seul, quatre le casque seul, trois n’ont rien. Les douze points des trois derniers groupes sont marqués : ils restent dehors.',
    },
    'Question : « Quel mot relie les raisons de rester dehors ? » « Ou ».',
  ),
  moteur.ecranV2(
    {
      screenId: COURS_NIER,
      titre: 'Cours : écrire le contraire',
      diffusion: 'catalogue',
      dureeMinutes: 3,
      concepts: ['negation', 'proposition', 'tableur'],
      notes: moteur.puces(
        'Faire redire : nier chaque condition, échanger le petit mot.',
      ),
    },
    'lesson',
    {
      title: 'Écrire le contraire : nier, puis échanger',
      blocks: [
        {
          kind: 'property',
          title: 'Une comparaison',
          text: 'Dans le contraire, la borne change de camp.',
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
            'Prime si un animateur fait au moins 25 soirées ou si sa note atteint 4 sur 5. Soirées en B2, note en C2.',
          etapes: [
            {
              id: 'propositions',
              intitule: 'Les deux prédicats',
              raisonnement:
                'P : « s ≥ 25 », s les soirées. Q : « n ≥ 4 », n la note. Prime si « P ou Q ».',
              invite: 'Quelles sont les deux conditions ?',
            },
            {
              id: 'negations',
              intitule: 'Nier chaque condition',
              raisonnement: 'non P : « s < 25 ». non Q : « n < 4 ».',
              invite: 'Quel est le contraire de chaque condition ?',
            },
            {
              id: 'morgan',
              intitule: 'Échanger le connecteur',
              raisonnement: 'Pas de prime si « s < 25 et n < 4 ».',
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
        'Faire écrire P et Q avant de nier.',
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
            'Quels clients paient leur livraison ?',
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
            'P : « le panier p dépasse 30 € ». Quelle est sa négation ?',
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
        `non (P ou Q) = non P et non Q. À ${SEUIL_DE_LA_LIVRAISON} € pile, la livraison est offerte.`,
      ],
      [
        'b1-05-a3-contraire-remise',
        `non (P et Q) = non P ou non Q : un manque suffit. À ${SEUIL_DE_LA_REMISE} € pile, un fidèle a la remise.`,
      ],
      [
        'b1-05-a3-predicat',
        'À 30 €, « p > 30 » est fausse : son contraire accepte 30.',
      ],
      [
        'b1-05-a3-non-et-tableur',
        'NON(ET(A;B)) = OU(NON(A);NON(B)). = devient <>, >= devient <.',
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
        'Faire écrire la condition de F2 sur papier avant de la taper.',
        'Erreurs à chercher : OU pour ET ; > pour >= ; textes sans guillemets.',
        'Papier : formules écrites dans la grille.',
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
        `${FORMULE_DE_LA_REMISE}, recopiée vers le bas : il faut les deux conditions, ${SEUIL_DE_LA_REMISE} € compris.`,
      ],
      [
        'F2 à F7',
        `${FORMULE_DU_PORT}, recopiée vers le bas : ${FRAIS_DE_PORT} € de port seulement si les deux conditions manquent.`,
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
        'Transition : « Comment contrôler une règle sur tout un fichier ? »',
      ),
      proprietes: {
        intitule: 'Cas neuf : la salle et la boisson de Tours',
        consigne: `Salle prêtée aux groupes d’au moins 8 joueurs qui ont réservé. Boisson offerte aux porteurs de la carte ou aux moins de 12 ans. ${DONNEES_FICTIVES}`,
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
            'Carte en B2 (« oui » ou « non »), âge en C2. Quelle formule repère ceux qui paient ?',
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
        'Un seul manque suffit. Un groupe de 8 joueurs qui a réservé a la salle.',
      ],
      [
        'b1-05-a3-neuf-boisson',
        'Pour payer : ni carte, ni moins de 12 ans. À 12 ans pile, on paie.',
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
        '« Un seul » : une exception suffit.',
        '« Aucune table n’est sans animateur » : rien ne dit que c’est le même.',
      ),
    },
    [
      moteur.vote(
        'b1-05-a4-vote-tous',
        'quantificateur',
        false,
        '« Tous les jeux du rayon sont en stock. » Combien de jeux en rupture suffisent, au minimum, pour la contredire ?',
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
        '« Tous en stock » est fausse : il en manque un. « Aucun en stock » est fausse aussi.',
      source: 'Données fictives.',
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
        'Lire à voix haute : ∀ « pour tout », ∃ « il existe ».',
        'L’ordre : une clé par casier, ou un passe-partout.',
      ),
    },
    'lesson',
    {
      title: 'Pour tout, il existe',
      blocks: [
        {
          kind: 'definition',
          title: 'Contredire, prouver',
          text: 'Un contre-exemple contredit « pour tout » (∀). Un cas prouve « il existe » (∃).',
          formula:
            'non (∀x, P(x)) : ∃x, non P(x)\nnon (∃x, P(x)) : ∀x, non P(x)',
        },
        {
          kind: 'property',
          title: 'L’ordre compte',
          text: '« Pour tout x, il existe y » : y change avec x. « Il existe y pour tout x » : le même y.',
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
            'Cinq jeux du bar de Tours, en stock : 7, 0, 11, 6 et 14. Chaque jeu a un fournisseur.',
          etapes: [
            {
              id: 'pour-tout',
              intitule: '« Tous » ?',
              raisonnement:
                'Le deuxième jeu, à 0, est un contre-exemple : fausse.',
              invite: '« Tous les jeux sont en stock » : vraie ou fausse ?',
            },
            {
              id: 'negation-pour-tout',
              intitule: 'Le contraire de « tous »',
              raisonnement: '« Au moins un jeu n’est pas en stock ».',
              invite: 'Quel est son contraire ?',
            },
            {
              id: 'negation-il-existe',
              intitule: 'Le contraire de « il existe »',
              raisonnement:
                'Vraie : le dernier en a 14. Son contraire : « tous les jeux ont 12 exemplaires au plus ».',
              invite:
                '« Il existe un jeu à plus de 12 exemplaires » : vraie ? Son contraire ?',
            },
            {
              id: 'ordre',
              intitule: 'L’ordre',
              raisonnement:
                '« Chaque jeu a un fournisseur » est vraie. « Un fournisseur livre tous les jeux » : pas forcément.',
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
      notes: ['S’arrêter sur le contraire de « tous ».'],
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
        'Faire nommer chaque client qui contredit la règle.',
        'Papier : exercice 4 du livret, fichier imprimé.',
      ),
      proprietes: {
        renvoi: RENVOI_AU_FICHIER_DES_CLIENTS,
        intitule: 'Exercice 4 — Contrôler le fichier des clients',
        consigne: REGLE_DE_LA_LIVRAISON,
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
            'Théo affirme : « tous les abonnés sont fidèles ». Quel est le contraire ?',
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
            `Clients au panier d’au moins ${SEUIL_DE_LA_LIVRAISON} €. A : « pour chaque client, il existe une colonne où il a “oui” ». B : « il existe une colonne où tous ont “oui” ». Laquelle est vraie ?`,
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
        `Bilal et Gaël : panier d’au moins ${SEUIL_DE_LA_REMISE} €, non fidèles.`,
      ],
      [
        'b1-05-a4-livraison',
        'Ana, Bilal, David et Farid. Bilal et Farid comptent une seule fois.',
      ],
      ['b1-05-a4-negation-tous', 'Un abonné non fidèle suffit : Bilal.'],
      [
        'b1-05-a4-negation-existe',
        '« Il existe » devient « pour tout », et « au moins 80 € » devient « moins de 80 € ».',
      ],
      [
        'b1-05-a4-ordre',
        'A : Ana a « oui » à Fidèle, Bilal à Abonné, Farid aux deux. B : Bilal n’est pas fidèle, Ana n’est pas abonnée.',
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
        consigne: `${PLANNING_DES_SOIREES}. ${DONNEES_FICTIVES}`,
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
        'Lundi, jeudi et samedi. Vendredi a 18 joueurs ; dimanche en a 20, ce qui ne dépasse pas 20.',
      ],
      [
        'b1-05-a4-neuf-ordre',
        'Chaque soirée a son animateur : A est vraie. Zoé manque jeudi, Malik manque lundi : B est fausse.',
      ],
      [
        'b1-05-a4-neuf-negation',
        'Une soirée suffit à contredire « toutes ». Le contraire de « plus de 15 » accepte 15.',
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
