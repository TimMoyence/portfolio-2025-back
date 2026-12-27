import { buildCoursDuContenu } from '../../../../../../../test/factories/formations/cours/contenus-de-cours.factory';
import * as feuille from '../../../../../../../test/helpers/formations/cours/feuille-de-cours';
import * as fiche from '../../../../../../../test/helpers/formations/cours/fiche-de-cours';
import { nombreFrancais } from '../../../../../../common/domain/nombres/ecriture-francaise';
import { cueillirDansArbre } from '../../../../domain/cours/confidentialite/ArbreDeValeurs';
import { COURS_B2_09 } from './b2-09.cours';

const COURS = buildCoursDuContenu(COURS_B2_09);

const VOTES = fiche.votesDuContenu(COURS_B2_09);

const justeDe = (id: string): string[] =>
  VOTES.filter((vote) => vote.id === id)
    .flatMap(({ options }) => options)
    .filter(({ confusion }) => confusion === null)
    .map(({ libelle }) => libelle);

const choixDe = (id: string): string[] =>
  VOTES.filter((vote) => vote.id === id)
    .flatMap(({ options }) => options)
    .map(({ libelle }) => libelle);

const NOMBRE = String.raw`(?:\d{1,3}(?: \d{3})+|\d+(?:,\d+)?)`;
const CALCUL = `${NOMBRE}(?: [+−×÷] ${NOMBRE})*`;
const CALCUL_AVANT = new RegExp(`(?<![\\d,])${CALCUL}$`, 'u');
const CALCUL_APRES = new RegExp(`^${CALCUL}(?![\\d,])`, 'u');
const OPERATEUR = /[+−×÷]/u;

const lire = (nombre: string): number =>
  Number(nombre.replaceAll(' ', '').replace(',', '.'));

const enchainer = (
  morceaux: readonly string[],
  valeur: (morceau: string) => number,
  operations: Readonly<Record<string, (a: number, b: number) => number>>,
): number =>
  morceaux
    .slice(1)
    .reduce(
      (total, morceau) =>
        operations[morceau[0]](total, valeur(morceau.slice(2))),
      valeur(morceaux[0]),
    );

const produit = (terme: string): number =>
  enchainer(terme.split(/ (?=[×÷] )/u), lire, {
    '×': (a, b) => a * b,
    '÷': (a, b) => a / b,
  });

const valeurDe = (calcul: string): number =>
  enchainer(calcul.split(/ (?=[+−] )/u), produit, {
    '+': (a, b) => a + b,
    '−': (a, b) => a - b,
  });

const precisionDe = (nombre: string): number =>
  10 ** -(nombre.split(',')[1]?.length ?? 0) / 2;

function egalitesDe(texte: string): { ecrite: string; juste: boolean }[] {
  return [...texte.matchAll(/ ([=≈]) /gu)].flatMap(({ index, 1: signe }) => {
    const debut = texte.slice(0, index);
    const suite = texte.slice(index + 3);
    const gauche = CALCUL_AVANT.exec(debut)?.[0];
    const droite = CALCUL_APRES.exec(suite)?.[0];
    if (gauche === undefined || droite === undefined) {
      return [];
    }
    const avant = debut.slice(0, -gauche.length).trimEnd().slice(-1);
    const apres = suite.slice(droite.length).trimStart().slice(0, 1);
    if (
      OPERATEUR.test(avant) ||
      OPERATEUR.test(apres) ||
      !OPERATEUR.test(gauche + droite)
    ) {
      return [];
    }
    const ecart = Math.abs(valeurDe(gauche) - valeurDe(droite));
    return [
      {
        ecrite: `${gauche} ${signe} ${droite}`,
        juste: ecart <= (signe === '=' ? 0 : precisionDe(droite)) + 1e-9,
      },
    ];
  });
}

const boutique = { lettre: 0.4, achat: 0.55, achatSinon: 0.2 };
const salon = {
  visiteurs: 500,
  proprietaires: 200,
  devis: 62,
  autres: 300,
  devisDesAutres: 99,
};
const DEVIS = salon.devis + salon.devisDesAutres;
const ateliers = { rochelle: 0.7, defautRochelle: 0.04, defautRochefort: 0.09 };
const PAR_ROCHEFORT = (1 - ateliers.rochelle) * ateliers.defautRochefort;
const PAR_LA_ROCHELLE = ateliers.rochelle * ateliers.defautRochelle;
const DEFAUT = PAR_LA_ROCHELLE + PAR_ROCHEFORT;
const paiement = { troisFois: 0.3, retard: 0.16, retardSinon: 0.05 };
const RETARD_EN_TROIS_FOIS = paiement.troisFois * paiement.retard;
const RETARD =
  RETARD_EN_TROIS_FOIS + (1 - paiement.troisFois) * paiement.retardSinon;
const clients = {
  tous: 500,
  lettre: 150,
  sac: 100,
  lettreEtSac: 30,
  mobile: 225,
  mobileEtSac: 60,
};
const coutures = {
  toutes: 2000,
  neuve: 600,
  aReprendre: 160,
  neuveEtReprise: 48,
  epaisse: 800,
  epaisseEtReprise: 88,
};

const independants = (
  tous: number,
  a: number,
  b: number,
  aEtB: number,
): string =>
  Math.abs(aEtB / tous - (a / tous) * (b / tous)) < 1e-9
    ? 'Indépendants'
    : 'Non indépendants';

const reseau = {
  visiteurs: 800,
  acheteurs: 240,
  venus: 160,
  venusAcheteurs: 40,
};
const OUVERTURES = {
  'b2-09-a1-vote-contraire': [
    [1 - 0.15, 2, null],
    [0.15, 2, 'complementaire-oublie'],
    [1 + 0.15, 2, 'complementaire-oublie'],
  ],
  'b2-09-a1-vote-reunion': [
    [0.5 + 0.4 - 0.15, 2, null],
    [0.5 + 0.4, 1, 'reunion-sans-intersection'],
    [0.5 + 0.4 + 0.15, 2, 'reunion-sans-intersection'],
  ],
  'b2-09-a2-vote-groupe': [
    [reseau.venusAcheteurs / reseau.venus, 2, null],
    [reseau.venusAcheteurs / reseau.visiteurs, 2, 'mauvais-total-du-tableau'],
    [reseau.acheteurs / reseau.visiteurs, 1, 'condition-ignoree'],
  ],
} as const;

const JUGEMENTS = {
  'b2-09-a2-vote-sens': [
    '« Parmi les acheteurs, la part venue du réseau social. » Par quoi divise-t-on ?',
    'Par le nombre d’acheteurs',
  ],
  'b2-09-a3-vote-chemins': ['combien de chemins finissent par C ?', 'Deux'],
  'b2-09-a3-vote-condition': [
    'Une voile revient défectueuse. Quelle probabilité dit si elle vient de Rochefort ?',
    'P_D(F)',
  ],
  'b2-09-a4-vote-incompatibles': [
    'Une voile ne peut pas être cousue à la fois à La Rochelle (R) et à Rochefort (F). R et F sont-ils indépendants ?',
    'Non',
  ],
  'b2-09-a4-vote-calcul': [
    'Pour affirmer que deux événements sont indépendants, que faut-il ?',
    'Un calcul qui compare deux probabilités',
  ],
  'b2-09-r-contraire': ['Comment obtenir P(Ā) ?', 'En retirant P(A) de 1'],
  'b2-09-r-reunion': ['Que vaut P(A ∪ B) ?', 'P(A) + P(B) − P(A ∩ B)'],
  'b2-09-r-chemin': [
    'comment obtenir la probabilité d’un chemin ?',
    'On multiplie les probabilités de ses branches',
  ],
  'b2-09-r-noeud': [
    'Un nœud porte deux branches',
    'Le complément à 1 de la première',
  ],
  'b2-09-r-conditionnelle': [
    'Sur la branche qui va de A vers B',
    'La probabilité de B sachant A, P_A(B)',
  ],
  'b2-09-r-tableau': [
    'par quoi divise-t-on pour obtenir P_A(B) ?',
    'Par l’effectif de la ligne A',
  ],
  'b2-09-r-sens': [
    '« Parmi les clients qui achètent, la part venue de la lettre. »',
    'P_achat(lettre)',
  ],
  'b2-09-r-partition': [
    'Combien de chemins somme-t-on pour obtenir P(B)',
    'Les deux chemins qui finissent par B',
  ],
  'b2-09-r-ponderation': [
    'P(B) par les probabilités totales sur la partition A, Ā ?',
    'P(A) × P_A(B) + P(Ā) × P_Ā(B)',
  ],
  'b2-09-r-remonter': [
    'Comment obtenir P_B(A)',
    'Le chemin A puis B, divisé par P(B)',
  ],
  'b2-09-r-independance': [
    'Comment justifier que A et B sont indépendants ?',
    'En vérifiant que P(A ∩ B) égale P(A) × P(B)',
  ],
  'b2-09-r-independance-arbre': [
    'Sur un arbre, P_A(B) = P_Ā(B).',
    'Ils sont indépendants',
  ],
  'b2-09-a2-lecture': ['Sur l’arbre, que représente 0,55 ?', 'P_L(A)'],
  'b2-09-a2-complement': [
    'Que vaut P_L̄(Ā), la part des non-acheteurs parmi les clients venus autrement ?',
    nombreFrancais(1 - boutique.achatSinon, 1),
  ],
  'b2-09-a2-neuf-lecture': ['Que représente 99 ÷ 300 ?', 'P_B̄(D)'],
  'b2-09-a3-formule': [
    'Quelle écriture donne P(D) ?',
    'P(D) = 0,7 × 0,04 + 0,3 × 0,09',
  ],
  'b2-09-a3-remonter': [
    'Une voile est défectueuse. Quelle écriture donne la probabilité qu’elle vienne de Rochefort ?',
    'P(F ∩ D) ÷ P(D)',
  ],
  'b2-09-a3-neuf-sens': [
    '« Parmi les paiements en retard, la part de ceux en trois fois. »',
    'P_R(T)',
  ],
  'b2-09-a4-lettre-sac': ['Que sont L et B ?', 'Indépendants'],
  'b2-09-a4-mobile-sac': ['Que sont M et B ?', 'Non indépendants'],
  'b2-09-a4-neuf-toile': ['Que sont K et E ?', 'Non indépendants'],
  'b2-09-a4-neuf-machine': ['Que sont N et E ?', 'Indépendants'],
} as const;

interface Branche {
  readonly evenement: string;
  readonly probabilite: number;
  readonly produit?: number;
  readonly branches?: readonly Branche[];
}

const nombresDeLArbre = (branches: readonly Branche[]): number[] => {
  const issues = branches.map((branche) => branche.branches ?? []);
  return [
    ...branches.map(({ probabilite }) => probabilite),
    ...issues.flat().map(({ probabilite }) => probabilite),
    ...issues.flat().map(({ produit: bout }) => Number(bout)),
  ];
};

const DONNEES_DES_ECRANS = [
  [
    'B2-09-A4-05-EXEMPLE',
    [
      'Un samedi, sur 240 clients, 84 viennent de la lettre (L), 120 achètent un sac (B) et 42 font les deux.',
      'P(L ∩ B) = 42 ÷ 240 = 0,175.',
      'P_L(B) = 42 ÷ 84 = 0,5',
    ],
  ],
  [
    'B2-09-A1-04-VOTE-LYCEE',
    [
      'la probabilité de tirer une bille rouge vaut 0,15. Que vaut la probabilité de ne pas tirer une bille rouge ?',
      'P(A) = 0,5, P(B) = 0,4 et P(A ∩ B) = 0,15. Que vaut P(A ∪ B) ?',
    ],
  ],
  [
    'B2-09-A2-01-QUESTION',
    [
      'Sur 800 visiteurs, 240 achètent. 160 viennent d’un réseau social, dont 40 achètent. Parmi les visiteurs venus du réseau, quelle part achète ?',
    ],
  ],
  [
    'B2-09-A2-05-EXEMPLE',
    [
      '45 % des colis partent en point relais (R). 90 % d’entre eux arrivent à l’heure (H) ; parmi les autres, 70 %.',
      'P(R) = 0,45',
      'P_R(H) = 0,9',
      'Sous R̄ : 0,7 et 0,3.',
      'P(R ∩ H) = 0,45 × 0,9 = 0,405.',
    ],
  ],
  [
    'B2-09-A2-07-TABLEAU-CROISE',
    [
      'Sur 1 000 commandes du mois, 300 sont venues de la lettre (L). 35 % des commandes venues de la lettre comportent un sac (B), contre 20 % des autres.',
    ],
  ],
  [
    'B2-09-A3-01-QUESTION',
    [
      'Un client paie sur mobile (M) ou non (M̄), puis par carte (C) ou non. Sur cet arbre, combien de chemins finissent par C ?',
    ],
  ],
  [
    'B2-09-A3-04-EXEMPLE',
    [
      '75 % des rouleaux de toile viennent du fournisseur habituel (H), les autres d’un nouveau. 4 % des rouleaux habituels sont refusés (X), contre 14 % des nouveaux.',
      'H puis X : 0,75 × 0,04 = 0,03. H̄ puis X : 0,25 × 0,14 = 0,035.',
      'P_X(H) = 0,03 ÷ 0,065 ≈ 0,46.',
    ],
  ],
  [
    'B2-09-A2-06-EXERCICE',
    [
      '40 % des clients de la boutique sont venus par la lettre d’information (L). Parmi eux, 55 % achètent (A) ; parmi les autres clients, 20 % achètent.',
      'Combien vaut P(L ∩ A) ?',
      'Combien vaut P(L̄ ∩ Ā) ?',
    ],
  ],
  [
    'B2-09-A2-08-CAS-NEUF',
    [
      '500 visiteurs du salon nautique : 200 ont déjà un bateau (B), dont 62 demandent un devis (D). Parmi les 300 autres, 99 demandent un devis.',
      'Combien vaut P_B(D) ?',
      'Combien vaut P_D(B) ?',
      'Que représente 99 ÷ 300 ?',
    ],
  ],
  [
    'B2-09-A3-05-EXERCICE',
    [
      '70 % des voiles sont cousues à La Rochelle (R), les autres à Rochefort (F). 4 % des voiles de La Rochelle sont défectueuses (D), contre 9 % de celles de Rochefort.',
      'Combien vaut P(D) ?',
      'Combien vaut P_D(F) ?',
    ],
  ],
  [
    'B2-09-A3-06-CAS-NEUF',
    [
      '30 % des paiements se font en trois fois (T). 16 % d’entre eux arrivent en retard (R), contre 5 % des paiements en une fois.',
      'Combien vaut P(R)',
      '« Parmi les paiements en retard, la part de ceux en trois fois. »',
    ],
  ],
  [
    'B2-09-A4-06-EXERCICE',
    [
      'Un autre mois, sur 500 clients : 150 viennent de la lettre (L), 100 achètent un sac (B), 30 font les deux. 225 sont sur mobile (M), dont 60 achètent un sac.',
      'Combien vaut P_M(B) ?',
    ],
  ],
  [
    'B2-09-A4-07-CAS-NEUF',
    [
      'Sur 2 000 coutures contrôlées, 160 sont à reprendre (E). 600 sont faites sur la machine neuve (N), dont 48 à reprendre. 800 sont en toile épaisse (K), dont 88 à reprendre.',
      'Combien vaut P_K(E) ?',
    ],
  ],
] as const;

describe('B209-1 · le cours se recalcule', () => {
  fiche.decrireUnCoursPubliable(COURS, { ecrans: 28, minutes: 135 });

  it('propose deux mauvaises réponses au moins à chaque question à choix', () => {
    fiche.attendreDeuxPiegesParVote(VOTES);
  });

  it('recalcule chaque égalité écrite dans le cours', () => {
    const egalites = cueillirDansArbre(
      { ecrans: COURS_B2_09.ecrans },
      (_, element) =>
        typeof element === 'string' ? egalitesDe(element) : null,
    );

    expect(egalites.length).toBeGreaterThan(40);
    expect(
      egalites.filter(({ juste }) => !juste).map(({ ecrite }) => ecrite),
    ).toEqual([]);
  });

  it.each(DONNEES_DES_ECRANS)(
    'écrit à %s les données que le calcul reprend',
    (screenId, phrases) => {
      const texte = feuille.texteDeLEcran(COURS_B2_09, screenId);

      phrases.forEach((phrase) => expect(texte).toContain(phrase));
    },
  );

  it('recalcule chaque réponse numérique et ses pièges depuis les données des énoncés', () => {
    fiche.attendreLesNumeriques(COURS, {
      'b2-09-a2-intersection': [
        boutique.lettre * boutique.achat,
        boutique.lettre + boutique.achat,
        boutique.achat,
      ],
      'b2-09-a2-chemin': [
        (1 - boutique.lettre) * (1 - boutique.achatSinon),
        (1 - boutique.lettre) * boutique.achatSinon,
        1 - boutique.lettre + (1 - boutique.achatSinon),
      ],
      'b2-09-a2-neuf-ligne': [
        salon.devis / salon.proprietaires,
        salon.devis / salon.visiteurs,
        salon.devis / DEVIS,
      ],
      'b2-09-a2-neuf-colonne': [
        salon.devis / DEVIS,
        salon.devis / salon.visiteurs,
        salon.devis / salon.proprietaires,
      ],
      'b2-09-a3-defaut': [
        DEFAUT,
        ateliers.defautRochelle + ateliers.defautRochefort,
        PAR_LA_ROCHELLE,
      ],
      'b2-09-a3-rochefort': [
        PAR_ROCHEFORT / DEFAUT,
        ateliers.defautRochefort,
        PAR_ROCHEFORT,
        1 - ateliers.rochelle,
      ],
      'b2-09-a3-neuf-retard': [
        RETARD,
        paiement.retard + paiement.retardSinon,
        RETARD_EN_TROIS_FOIS,
      ],
      'b2-09-a3-neuf-trois-fois': [
        RETARD_EN_TROIS_FOIS / RETARD,
        paiement.retard,
        paiement.troisFois,
      ],
      'b2-09-a4-mobile': [
        clients.mobileEtSac / clients.mobile,
        clients.mobileEtSac / clients.tous,
        clients.mobileEtSac / clients.sac,
      ],
      'b2-09-a4-neuf-epaisse': [
        coutures.epaisseEtReprise / coutures.epaisse,
        coutures.epaisseEtReprise / coutures.toutes,
        coutures.epaisseEtReprise / coutures.aReprendre,
      ],
    });
  });

  it('juge chaque indépendance par le calcul, sur des événements qui peuvent arriver ensemble', () => {
    const { tous, lettre, sac, lettreEtSac, mobile, mobileEtSac } = clients;
    const verdicts = {
      'b2-09-a4-lettre-sac': independants(tous, lettre, sac, lettreEtSac),
      'b2-09-a4-mobile-sac': independants(tous, mobile, sac, mobileEtSac),
      'b2-09-a4-neuf-machine': independants(
        coutures.toutes,
        coutures.neuve,
        coutures.aReprendre,
        coutures.neuveEtReprise,
      ),
      'b2-09-a4-neuf-toile': independants(
        coutures.toutes,
        coutures.epaisse,
        coutures.aReprendre,
        coutures.epaisseEtReprise,
      ),
    };

    expect(new Set(Object.values(verdicts)).size).toBe(2);
    for (const [id, verdict] of Object.entries(verdicts)) {
      expect(justeDe(id)).toEqual([verdict]);
      expect(new Set(choixDe(id))).toEqual(
        new Set(['Indépendants', 'Non indépendants', 'Incompatibles']),
      );
    }
  });

  it('juge chaque question à choix, énoncé et bonne réponse', () => {
    expect(new Set(VOTES.map(({ id }) => id))).toEqual(
      new Set([...Object.keys(JUGEMENTS), ...Object.keys(OUVERTURES)]),
    );
    for (const [id, [enonce, juste]] of Object.entries(JUGEMENTS)) {
      expect(VOTES.find((vote) => vote.id === id)?.enonce).toContain(enonce);
      expect(justeDe(id)).toEqual([juste]);
    }
  });

  it('recalcule les choix chiffrés des votes d’ouverture, chacun avec sa confusion', () => {
    for (const [id, choix] of Object.entries(OUVERTURES)) {
      expect(
        VOTES.find((vote) => vote.id === id)?.options.map(
          ({ libelle, confusion }) => [libelle, confusion],
        ),
      ).toEqual(
        choix.map(([valeur, decimales, confusion]) => [
          nombreFrancais(valeur, decimales),
          confusion,
        ]),
      );
    }
  });

  it.each([
    'B2-09-A2-03-ARBRE-PAIEMENTS',
    'B2-09-A3-02-ARBRE-RETOURS',
    'B2-09-A4-03-ARBRE-LETTRE',
  ])('décrit à %s les nombres que l’arbre dessine, dans leur ordre', (id) => {
    const { branches, description } = feuille.proprietesV2(COURS_B2_09, id);
    const ecrits = String(description).match(/\d,\d+/gu) ?? [];

    expect(ecrits.map(lire)).toEqual(
      nombresDeLArbre(branches as readonly Branche[]),
    );
  });

  it('annonce au tableau croisé les totaux que le corrigé donne, sans dire sur quel effectif prendre la part', () => {
    const corrige = fiche.corrigeDe(COURS, 'b2-09-a2-tableau-croise');
    const saisies = corrige.type === 'tableau' ? corrige.attendus : [];
    const consignes = feuille.texteDeLEcran(
      COURS_B2_09,
      'B2-09-A2-07-TABLEAU-CROISE',
    );

    expect(
      saisies.reduce((total, { valeur }) => total + Number(valeur), 0),
    ).toBe(1000);
    expect(consignes).toContain(
      'vérifiez que les totaux des deux colonnes saisies redonnent ensemble 1 000.',
    );
    expect(consignes).not.toContain('se prend sur l’effectif de la ligne');
  });

  it('choisit l’écriture de P(D) dont la valeur est la probabilité totale', () => {
    const valeurs = Object.fromEntries(
      choixDe('b2-09-a3-formule').map((choix) => [
        choix,
        valeurDe(choix.replace('P(D) = ', '')),
      ]),
    );
    const [juste] = justeDe('b2-09-a3-formule');

    expect(Object.keys(valeurs)).toHaveLength(3);
    expect(valeurs[juste]).toBeCloseTo(DEFAUT, 9);
    expect(
      Object.values(valeurs).filter(
        (valeur) => Math.abs(valeur - DEFAUT) < 1e-9,
      ),
    ).toHaveLength(1);
  });

  it('emploie à l’exercice sur l’indépendance d’autres effectifs que l’exemple guidé', () => {
    const exemple = feuille.texteDeLEcran(COURS_B2_09, 'B2-09-A4-05-EXEMPLE');
    const suite = ['B2-09-A4-06-EXERCICE', 'B2-09-A4-07-CAS-NEUF'].map(
      (screenId) => feuille.texteDeLEcran(COURS_B2_09, screenId),
    );

    for (const effectif of ['84', '120', '42', '240']) {
      expect(exemple).toMatch(new RegExp(`(?<![\\d,])${effectif}(?![\\d,])`));
      suite.forEach((texte) =>
        expect(texte).not.toMatch(
          new RegExp(`(?<![\\d,])${effectif}(?![\\d,])`),
        ),
      );
    }
  });
});
