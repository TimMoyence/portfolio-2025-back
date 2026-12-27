import { buildCoursDuContenu } from '../../../../../../../test/factories/formations/cours/contenus-de-cours.factory';
import * as fiche from '../../../../../../../test/helpers/formations/cours/fiche-de-cours';
import { ecranDuContenu } from '../../../../../../../test/helpers/formations/cours/fiche-de-cours';
import {
  proprietesV2,
  texteDeLEcran,
} from '../../../../../../../test/helpers/formations/cours/feuille-de-cours';
import { cueillirDansArbre } from '../../../../domain/cours/confidentialite/ArbreDeValeurs';
import { verifierStructure } from '../../../../domain/cours/structure/StructureCours';
import { evaluerFeuille } from '../../../../domain/cours/formule/Formule';
import { formulesDuTexte } from '../../../../../../../test/helpers/formations/cours/relecture-de-cours';
import { implique } from '../../../../../../common/domain/logique/implique';
import { COURS_B1_05 } from './b1-05.cours';

const COURS = buildCoursDuContenu(COURS_B1_05);

interface OptionDeVote {
  readonly libelle: string;
  readonly confusion: string | null;
}

interface VoteStocke {
  readonly id: string;
  readonly type: 'vote';
  readonly enonce: string;
  readonly options: readonly OptionDeVote[];
}

const estUnVote = (noeud: unknown): noeud is VoteStocke =>
  typeof noeud === 'object' &&
  noeud !== null &&
  'type' in noeud &&
  noeud.type === 'vote';

const VOTES = cueillirDansArbre({ ecrans: COURS_B1_05.ecrans }, (_, element) =>
  estUnVote(element) ? [element] : null,
);

const voteDe = (id: string): VoteStocke | undefined =>
  VOTES.find((vote) => vote.id === id);

const choixDe = (id: string): Record<string, string | null> =>
  Object.fromEntries(
    (voteDe(id)?.options ?? []).map(({ libelle, confusion }) => [
      libelle,
      confusion,
    ]),
  );

type Candidat = readonly [nom: string, condition: boolean, mesure: number];
type Regle = (condition: boolean, mesure: number) => boolean;

const retenus = (candidats: readonly Candidat[], regle: Regle): string => {
  const noms = candidats
    .filter(([, condition, mesure]) => regle(condition, mesure))
    .map(([nom]) => nom);
  if (noms.length === candidats.length) {
    return 'Les trois';
  }
  if (noms.length === 0) {
    return 'Aucun des trois';
  }
  return noms.length === 1 ? `${noms[0]} seulement` : noms.join(' et ');
};

const CLIENTS = [
  { nom: 'Ana', fidele: true, panier: 72, abonne: false },
  { nom: 'Bilal', fidele: false, panier: 85, abonne: true },
  { nom: 'Chloé', fidele: true, panier: 50, abonne: false },
  { nom: 'David', fidele: true, panier: 38, abonne: true },
  { nom: 'Emma', fidele: false, panier: 45, abonne: false },
  { nom: 'Farid', fidele: true, panier: 64, abonne: true },
  { nom: 'Gaël', fidele: false, panier: 55, abonne: false },
  { nom: 'Hugo', fidele: true, panier: 49, abonne: false },
];

const SOIREES = [
  ['lundi', 24, ['Zoé']],
  ['mercredi', 26, ['Zoé', 'Malik']],
  ['jeudi', 22, ['Malik']],
  ['vendredi', 18, ['Malik']],
  ['samedi', 31, ['Malik']],
  ['dimanche', 20, ['Zoé']],
] as const;

const compter = <T>(liste: readonly T[], regle: (element: T) => boolean) =>
  liste.filter(regle).length;

type Predicat = (x: number, oui: boolean) => boolean;

const NEGATIONS: readonly (readonly [
  id: string,
  regle: Predicat,
  borne: number,
  choix: Readonly<Record<string, Predicat>>,
])[] = [
  [
    'b1-05-a3-contraire-livraison',
    (x, oui) => x >= 60 || oui,
    60,
    {
      '« Panier < 60 € et non abonné »': (x, oui) => x < 60 && !oui,
      '« Panier < 60 € ou non abonné »': (x, oui) => x < 60 || !oui,
      '« Panier ≤ 60 € et non abonné »': (x, oui) => x <= 60 && !oui,
    },
  ],
  [
    'b1-05-a3-contraire-remise',
    (x, oui) => oui && x >= 50,
    50,
    {
      '« Non fidèle ou panier < 50 € »': (x, oui) => !oui || x < 50,
      '« Non fidèle et panier < 50 € »': (x, oui) => !oui && x < 50,
      '« Non fidèle ou panier ≤ 50 € »': (x, oui) => !oui || x <= 50,
    },
  ],
  [
    'b1-05-a3-predicat',
    (x) => x > 30,
    30,
    {
      '« p ≤ 30 »': (x) => x <= 30,
      '« p < 30 »': (x) => x < 30,
      '« p ≥ 30 »': (x) => x >= 30,
    },
  ],
  [
    'b1-05-a3-non-et-tableur',
    (x, oui) => oui && x >= 3,
    3,
    {
      '=OU(D2<>"oui";E2<3)': (x, oui) => !oui || x < 3,
      '=ET(D2<>"oui";E2<3)': (x, oui) => !oui && x < 3,
      '=OU(D2<>"oui";E2<=3)': (x, oui) => !oui || x <= 3,
    },
  ],
  [
    'b1-05-a3-neuf-salle',
    (x, oui) => x >= 8 && oui,
    8,
    {
      '« Moins de 8 joueurs ou pas de réservation »': (x, oui) => x < 8 || !oui,
      '« Moins de 8 joueurs et pas de réservation »': (x, oui) => x < 8 && !oui,
      '« 8 joueurs au plus ou pas de réservation »': (x, oui) => x <= 8 || !oui,
    },
  ],
  [
    'b1-05-a3-neuf-boisson',
    (x, oui) => oui || x < 12,
    12,
    {
      '=ET(B2<>"oui";C2>=12)': (x, oui) => !oui && x >= 12,
      '=OU(B2<>"oui";C2>=12)': (x, oui) => !oui || x >= 12,
      '=ET(B2<>"oui";C2>12)': (x, oui) => !oui && x > 12,
    },
  ],
];

type Contraire = (liste: readonly number[]) => boolean;

const CONTRAIRES_DE_PHRASES: readonly (readonly [
  id: string,
  phrase: Contraire,
  valeurs: readonly number[],
  choix: Readonly<Record<string, Contraire>>,
])[] = [
  [
    'b1-05-a4-negation-tous',
    (fideles) => fideles.every((fidele) => fidele === 1),
    [0, 1],
    {
      '« Au moins un abonné n’est pas fidèle »': (fideles) =>
        fideles.some((fidele) => fidele === 0),
      '« Aucun abonné n’est fidèle »': (fideles) =>
        fideles.every((fidele) => fidele === 0),
      '« Plus de la moitié des abonnés ne sont pas fidèles »': (fideles) =>
        compter(fideles, (fidele) => fidele === 0) > fideles.length / 2,
    },
  ],
  [
    'b1-05-a4-negation-existe',
    (paniers) => paniers.some((panier) => panier >= 80),
    [79, 80, 81],
    {
      '« Tous les clients ont un panier de moins de 80 € »': (paniers) =>
        paniers.every((panier) => panier < 80),
      '« Il existe un client au panier de moins de 80 € »': (paniers) =>
        paniers.some((panier) => panier < 80),
      '« Tous les clients ont un panier de 80 € au plus »': (paniers) =>
        paniers.every((panier) => panier <= 80),
    },
  ],
  [
    'b1-05-a4-neuf-negation',
    (joueurs) => joueurs.every((nombre) => nombre > 15),
    [14, 15, 16],
    {
      '« Au moins une soirée a 15 joueurs ou moins »': (joueurs) =>
        joueurs.some((nombre) => nombre <= 15),
      '« Aucune soirée n’a plus de 15 joueurs »': (joueurs) =>
        joueurs.every((nombre) => nombre <= 15),
      '« Au moins une soirée a moins de 15 joueurs »': (joueurs) =>
        joueurs.some((nombre) => nombre < 15),
    },
  ],
];

const attendreUnSeulContraire = (
  id: string,
  estExact: (libelle: string) => boolean,
  libelles: readonly string[],
) => {
  const servis = Object.entries(choixDe(id));
  const exacts = libelles.filter(estExact);

  expect(new Set(servis.map(([libelle]) => libelle))).toEqual(
    new Set(libelles),
  );
  expect(
    servis
      .filter(([, confusion]) => confusion === null)
      .map(([libelle]) => libelle),
  ).toEqual(exacts);
  expect(exacts).toHaveLength(1);
};

const PHRASES_DES_QUESTIONS = [
  ['b1-05-a2-equivalence', 'A : la règle du contrôle.'],
  [
    'b1-05-a2-equivalence',
    'B : « la livraison est offerte si et seulement si le client est abonné »',
  ],
  ['b1-05-a2-equivalence', 'Ana n’est pas abonnée et sa livraison est offerte'],
  ['b1-05-a3-contraire-livraison', 'contraire de « panier ≥ 60 € ou abonné »'],
  ['b1-05-a3-contraire-remise', 'contraire de « fidèle et panier ≥ 50 € »'],
  ['b1-05-a3-predicat', 'p > 30. Quelle est sa négation'],
  ['b1-05-a3-non-et-tableur', '=NON(ET(D2="oui";E2>=3))'],
  ['b1-05-a4-negation-tous', '« tous les abonnés sont fidèles »'],
  [
    'b1-05-a4-negation-existe',
    'contraire de « il existe un client au panier d’au moins 80 € »',
  ],
  [
    'b1-05-a4-ordre',
    'A : « pour chacun de ces clients, il existe une colonne, Fidèle ou Abonné, où il a “oui” »',
  ],
  [
    'b1-05-a4-ordre',
    'B : « il existe une colonne, Fidèle ou Abonné, où tous ces clients ont “oui” »',
  ],
  ['b1-05-a4-ordre', 'panier d’au moins 60 €'],
  ['b1-05-a4-neuf-ordre', 'A : « à chaque soirée, il y a un animateur »'],
  [
    'b1-05-a4-neuf-ordre',
    'B : « il y a un animateur présent à toutes les soirées »',
  ],
  [
    'b1-05-a4-neuf-negation',
    'contraire de « toutes les soirées ont plus de 15 joueurs »',
  ],
] as const;

const REGLES_DES_ECRANS = [
  [
    'B1-05-A2-06-EXERCICE',
    [
      'Remise de 10 % du panier si le client est fidèle et si son panier atteint 50 €.',
      'Livraison offerte si le panier atteint 60 € ou si le client est abonné au club.',
      '« Si un client est abonné au club, alors sa livraison est offerte. »',
      'Quel client contredit la règle du contrôle ?',
      'Chloé est fidèle, panier de 50 €. Hugo est fidèle, panier de 49 €. Bilal n’est pas fidèle, panier de 85 €.',
      'Farid est abonné, panier de 64 €. Paul n’est pas abonné, panier de 60 €. Emma n’est pas abonnée, panier de 45 €.',
    ],
  ],
  [
    'B1-05-A2-07-CAS-NEUF',
    [
      'il faut avoir 16 ans ou plus et présenter un billet',
      'Sofia a 16 ans et un billet. Karim a 17 ans et pas de billet. Jules a 15 ans et un billet.',
      '12 joueurs sont membres du club, 9 sont mineurs, 4 sont les deux. Combien sont membres ou mineurs ?',
    ],
  ],
  [
    'B1-05-A3-08-CAS-NEUF',
    [
      'groupes d’au moins 8 joueurs qui ont réservé',
      'offerte aux porteurs de la carte ou aux moins de 12 ans',
    ],
  ],
  [
    'B1-05-A4-06-EXERCICE',
    [
      'pour tout client, si son panier atteint 50 €, alors il est fidèle ». Combien de clients la contredisent ?',
      'Livraison offerte si le panier atteint 60 € ou si le client est abonné au club.',
      'Combien de clients ont la livraison offerte ?',
    ],
  ],
  [
    'B1-05-A4-07-CAS-NEUF',
    [
      'si elle dépasse 20 joueurs, alors deux animateurs sont présents ». Combien de soirées la contredisent ?',
    ],
  ],
] as const;

const calculer = (formule: string, b2: number, c2: number) =>
  evaluerFeuille({
    lignes: 2,
    colonnes: 4,
    cellules: { B2: String(b2), C2: String(c2), D2: formule },
  }).get('D2')?.valeur;

const texteAvant = (screenId: string): string =>
  COURS_B1_05.ecrans
    .slice(0, fiche.rangDuContenu(COURS_B1_05, screenId))
    .map((ecran) => texteDeLEcran(COURS_B1_05, ecran.screenId))
    .join('\n');

describe('B105-1 · le cours se recalcule', () => {
  it('tient en 26 écrans et 121 minutes, et passe tous les contrôles de publication', () => {
    expect(COURS.gabarit).toBe('v4');
    expect(COURS.ecrans.length).toBeLessThanOrEqual(26);
    expect(COURS.dureeMinutes).toBeLessThanOrEqual(121);
    expect(verifierStructure(COURS)).toEqual([]);
  });

  it('propose deux mauvaises réponses au moins à chaque vote, jamais « vrai ou faux » seul', () => {
    expect(VOTES.length).toBeGreaterThan(0);
    expect(
      VOTES.filter(({ options }) => options.length < 3).map(({ id }) => id),
    ).toEqual([]);
  });

  it('garde à Inès Marchal son rôle de gérante, jamais celui d’une étudiante', () => {
    const phrases = JSON.stringify(COURS_B1_05)
      .split(/[.«»"]/u)
      .filter((phrase) => phrase.includes('Inès'));

    expect(texteDeLEcran(COURS_B1_05, 'B1-05-A1-02-MISSION')).toContain(
      'Inès Marchal, la gérante',
    );
    expect(phrases.filter((phrase) => /BTS|altern/u.test(phrase))).toEqual([]);
    expect(voteDe('b1-05-a2-vote-ou')?.enonce).toContain('Yanis');
  });

  it('recalcule qui obtient la remise, la livraison et l’entrée, avec chaque erreur de lecture', () => {
    const remise: Candidat[] = [
      ['Chloé', true, 50],
      ['Hugo', true, 49],
      ['Bilal', false, 85],
    ];
    const livraison: Candidat[] = [
      ['Farid', true, 64],
      ['Paul', false, 60],
      ['Emma', false, 45],
    ];
    const tournoi: Candidat[] = [
      ['Sofia', true, 16],
      ['Karim', false, 17],
      ['Jules', true, 15],
    ];

    expect(choixDe('b1-05-a2-remise')).toEqual({
      [retenus(remise, (p, x) => p && x >= 50)]: null,
      [retenus(remise, (p, x) => p && x > 50)]: 'borne-stricte-large',
      [retenus(remise, (p, x) => p || x >= 50)]: 'et-traduit-par-ou',
    });
    expect(choixDe('b1-05-a2-livraison')).toEqual({
      [retenus(livraison, (p, x) => p || x >= 60)]: null,
      [retenus(livraison, (p, x) => p !== x >= 60)]: 'ou-lu-exclusif',
      [retenus(livraison, (p, x) => p || x > 60)]: 'borne-stricte-large',
    });
    expect(choixDe('b1-05-a2-neuf-entree')).toEqual({
      [retenus(tournoi, (p, x) => p && x >= 16)]: null,
      [retenus(tournoi, (p, x) => p && x > 16)]: 'borne-stricte-large',
      [retenus(tournoi, (p, x) => p || x >= 16)]: 'et-traduit-par-ou',
    });
  });

  it.each(NEGATIONS)(
    'ne garde pour %s qu’un seul contraire exact, vérifié autour de la borne',
    (id, regle, borne, choix) => {
      const cas = [borne - 1, borne, borne + 1].flatMap((x) =>
        [true, false].map((oui) => [x, oui] as const),
      );

      attendreUnSeulContraire(
        id,
        (libelle) =>
          cas.every(([x, oui]) => choix[libelle](x, oui) === !regle(x, oui)),
        Object.keys(choix),
      );
    },
  );

  it.each(CONTRAIRES_DE_PHRASES)(
    'ne garde pour %s qu’un seul contraire exact, vérifié sur tous les petits fichiers',
    (id, phrase, valeurs, choix) => {
      const fichiers = valeurs.flatMap((un) =>
        valeurs.flatMap((deux) => valeurs.map((trois) => [un, deux, trois])),
      );

      attendreUnSeulContraire(
        id,
        (libelle) =>
          fichiers.every(
            (fichier) => choix[libelle](fichier) === !phrase(fichier),
          ),
        Object.keys(choix),
      );
    },
  );

  it('recalcule quel client contredit le contrôle, et ce que contredit Ana', () => {
    const portraits: Readonly<Record<string, readonly [boolean, boolean]>> = {
      'Un abonné qui paie sa livraison': [true, false],
      'Un non-abonné qui paie sa livraison': [false, false],
      'Un non-abonné dont la livraison est offerte': [false, true],
    };
    const [abonnee, offerte] = [false, true];

    attendreUnSeulContraire(
      'b1-05-a2-contredire',
      (libelle) => !implique(...portraits[libelle]),
      Object.keys(portraits),
    );
    attendreUnSeulContraire(
      'b1-05-a2-equivalence',
      (libelle) =>
        libelle.includes('A') === !implique(abonnee, offerte) &&
        libelle.includes('B') === (abonnee !== offerte),
      ['A et B', 'A seulement', 'B seulement'],
    );
  });

  it('écrit la prime de deux façons qui donnent le même résultat à chaque borne', () => {
    const formules = cueillirDansArbre(
      ecranDuContenu(COURS_B1_05, 'B1-05-A3-05-EXEMPLE'),
      (_, element) =>
        typeof element === 'string' && element.includes('=SI(')
          ? formulesDuTexte(element)
          : null,
    ).filter((formule) => formule.startsWith('=SI('));

    expect(formules).toHaveLength(2);
    for (const soirees of [24, 25]) {
      for (const note of [3, 4]) {
        expect(
          formules.map((formule) => calculer(formule, soirees, note)),
        ).toEqual(
          formules.map(() =>
            soirees >= 25 || note >= 4 ? 'prime' : 'sans prime',
          ),
        );
      }
    }
  });

  it.each(PHRASES_DES_QUESTIONS)(
    'pose à %s la phrase que le calcul juge : %s',
    (id, phrase) => {
      expect(voteDe(id)?.enonce).toContain(phrase);
    },
  );

  it.each(REGLES_DES_ECRANS)(
    'écrit à %s la règle et les cas que le calcul reprend',
    (screenId, phrases) => {
      const texte = texteDeLEcran(COURS_B1_05, screenId);

      phrases.forEach((phrase) => expect(texte).toContain(phrase));
    },
  );

  it('demande le minimum à trouver pour contredire « tous »', () => {
    expect(voteDe('b1-05-a4-vote-tous')?.enonce).toContain('au minimum');
  });

  it('fait lire « si et seulement si » et <> avant de les demander', () => {
    expect(texteAvant('B1-05-A2-06-EXERCICE')).toContain('si et seulement si');
    expect(texteAvant('B1-05-A3-06-EXERCICE')).toContain('<>');
  });

  it('ne nomme « il existe » gardé que pour le contraire d’un « il existe »', () => {
    expect(
      VOTES.filter(
        ({ enonce, options }) =>
          !enonce.includes('il existe') &&
          options.some(
            ({ confusion }) => confusion === 'negation-il-existe-gardee',
          ),
      ).map(({ id }) => id),
    ).toEqual([]);
    expect(
      VOTES.flatMap(({ options }) => options)
        .filter(
          ({ confusion, libelle }) =>
            confusion === 'negation-il-existe-gardee' &&
            /Tou(?:te)?s/u.test(libelle),
        )
        .map(({ libelle }) => libelle),
    ).toEqual([]);
  });

  it('dit « un fournisseur », jamais « son fournisseur », là où l’ordre est enseigné', () => {
    expect(texteDeLEcran(COURS_B1_05, 'B1-05-A4-04-EXEMPLE')).not.toContain(
      'son fournisseur',
    );
  });

  it.each([
    'B1-05-A2-02-GROUPES',
    'B1-05-A3-03-KARTING',
    'B1-05-A4-02-VITRINE',
  ])('signale fictives les données du schéma %s', (screenId) => {
    expect(texteDeLEcran(COURS_B1_05, screenId)).toContain('données fictives');
  });

  it('recalcule chaque comptage et ses pièges depuis les fichiers montrés à l’écran', () => {
    const planning = texteDeLEcran(COURS_B1_05, 'B1-05-A4-07-CAS-NEUF');

    expect(
      proprietesV2(COURS_B1_05, 'B1-05-A4-05-FICHIER-CLIENTS').rows,
    ).toEqual(
      CLIENTS.map(({ nom, fidele, panier, abonne }) => ({
        client: nom,
        fidele: fidele ? 'oui' : 'non',
        panier: `${panier} €`,
        abonne: abonne ? 'oui' : 'non',
      })),
    );
    SOIREES.forEach(([jour, joueurs, animateurs]) =>
      expect(planning).toContain(
        `${jour}, ${joueurs} joueurs, ${animateurs.join(' et ')}`,
      ),
    );
    fiche.attendreLesNumeriques(COURS, {
      'b1-05-a2-neuf-compter': [12 + 9 - 4, 12 + 9, 12 + 9 - 2 * 4],
      'b1-05-a4-contre-exemples': [
        compter(CLIENTS, ({ panier, fidele }) => panier >= 50 && !fidele),
        compter(CLIENTS, ({ fidele }) => !fidele),
        compter(CLIENTS, ({ panier, fidele }) => panier >= 50 !== fidele),
      ],
      'b1-05-a4-livraison': [
        compter(CLIENTS, ({ panier, abonne }) => panier >= 60 || abonne),
        compter(CLIENTS, ({ panier }) => panier >= 60) +
          compter(CLIENTS, ({ abonne }) => abonne),
        compter(CLIENTS, ({ panier, abonne }) => panier >= 60 !== abonne),
      ],
      'b1-05-a4-neuf-soirees': [
        compter(
          SOIREES,
          ([, joueurs, noms]) => joueurs > 20 && noms.length < 2,
        ),
        compter(SOIREES, ([, , noms]) => noms.length < 2),
        compter(
          SOIREES,
          ([, joueurs, noms]) => joueurs >= 20 && noms.length < 2,
        ),
      ],
    });
  });

  it('tient l’ordre des quantificateurs dans le fichier des clients et dans le planning', () => {
    const grosPaniers = CLIENTS.filter(({ panier }) => panier >= 60);
    const colonnes = ['fidele', 'abonne'] as const;

    expect(
      grosPaniers.every((client) =>
        colonnes.some((colonne) => client[colonne]),
      ),
    ).toBe(true);
    expect(
      colonnes.some((colonne) =>
        grosPaniers.every((client) => client[colonne]),
      ),
    ).toBe(false);
    expect(SOIREES.every(([, , noms]) => noms.length > 0)).toBe(true);
    expect(
      ['Zoé', 'Malik'].some((nom) =>
        SOIREES.every(([, , noms]) => noms.some((present) => present === nom)),
      ),
    ).toBe(false);
    expect(choixDe('b1-05-a4-ordre')['A seulement']).toBeNull();
    expect(choixDe('b1-05-a4-neuf-ordre')['A seulement']).toBeNull();
  });

  it('montre des groupes de points qui comptent juste', () => {
    const groupes = (screenId: string) =>
      cueillirDansArbre(
        ecranDuContenu(COURS_B1_05, screenId),
        (cle, element) =>
          cle === 'size' && typeof element === 'number' ? [element] : null,
      );
    const [deux, uneP, uneQ, aucune] = [6, 5, 7, 9];
    const [equipes, billet, casque, rien] = [8, 5, 4, 3];

    expect(groupes('B1-05-A2-02-GROUPES')).toEqual([
      deux,
      deux,
      uneP,
      uneP,
      uneQ,
      uneQ,
      aucune,
      0,
    ]);
    expect(texteDeLEcran(COURS_B1_05, 'B1-05-A2-05-EXEMPLE')).toContain(
      `${deux + uneP} + ${deux + uneQ} − ${deux} = ${deux + uneP + uneQ}`,
    );
    expect(groupes('B1-05-A3-03-KARTING')).toEqual([
      equipes,
      0,
      billet,
      billet,
      casque,
      casque,
      rien,
      rien,
    ]);
    expect(texteDeLEcran(COURS_B1_05, 'B1-05-A3-03-KARTING')).toContain(
      `${billet + casque + rien} sur ${equipes + billet + casque + rien}`,
    );
  });
});
