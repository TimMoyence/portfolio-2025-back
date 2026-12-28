import { buildCoursDuContenu } from '../../../../../../../test/factories/formations/cours/contenus-de-cours.factory';
import { attendreLesDonnees } from '../../../../../../../test/helpers/formations/cours/corrige/cours-a-annale';
import * as feuille from '../../../../../../../test/helpers/formations/cours/feuille-de-cours';
import * as fiche from '../../../../../../../test/helpers/formations/cours/fiche-de-cours';
import * as relecture from '../../../../../../../test/helpers/formations/cours/relecture-des-reponses';
import { nombreFrancais } from '../../../../../../common/domain/nombres/ecriture-francaise';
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
  'b2-09-a2-vote-sens': 'Par le nombre d’acheteurs',
  'b2-09-a3-vote-chemins': 'Deux',
  'b2-09-a3-vote-condition': 'P_D(F)',
  'b2-09-a4-vote-incompatibles': 'Non',
  'b2-09-a4-vote-calcul': 'Un calcul qui compare deux probabilités',
  'b2-09-r-contraire': 'En retirant P(A) de 1',
  'b2-09-r-reunion': 'P(A) + P(B) − P(A ∩ B)',
  'b2-09-r-chemin': 'On multiplie les probabilités de ses branches',
  'b2-09-r-noeud': 'Le complément à 1 de la première',
  'b2-09-r-conditionnelle': 'La probabilité de B sachant A, P_A(B)',
  'b2-09-r-tableau': 'Par l’effectif de la ligne A',
  'b2-09-r-sens': 'P_achat(lettre)',
  'b2-09-r-partition': 'Les deux chemins qui finissent par B',
  'b2-09-r-ponderation': 'P(A) × P_A(B) + P(Ā) × P_Ā(B)',
  'b2-09-r-remonter': 'Le chemin A puis B, divisé par P(B)',
  'b2-09-r-independance': 'En vérifiant que P(A ∩ B) égale P(A) × P(B)',
  'b2-09-r-independance-arbre': 'Ils sont indépendants',
  'b2-09-a2-lecture': 'P_L(A)',
  'b2-09-a2-complement': nombreFrancais(1 - boutique.achatSinon, 1),
  'b2-09-a2-neuf-lecture': 'P_B̄(D)',
  'b2-09-a3-formule': 'P(D) = 0,7 × 0,04 + 0,3 × 0,09',
  'b2-09-a3-remonter': 'P(F ∩ D) ÷ P(D)',
  'b2-09-a3-neuf-sens': 'P_R(T)',
  'b2-09-a4-lettre-sac': 'Indépendants',
  'b2-09-a4-mobile-sac': 'Non indépendants',
  'b2-09-a4-neuf-toile': 'Non indépendants',
  'b2-09-a4-neuf-machine': 'Indépendants',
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

const DONNEES_DES_ECRANS = {
  'B2-09-A4-05-EXEMPLE': '240 | 84 | 120 | 42 | 0,175 | 0,5',
  'B2-09-A1-04-VOTE-LYCEE': '0,15 | 0,5 | 0,4',
  'B2-09-A2-01-QUESTION': '800 | 240 | 160 | 40',
  'B2-09-A2-05-EXEMPLE': '45 % | 90 % | 70 % | 0,45 | 0,9 | 0,7 | 0,3 | 0,405',
  'B2-09-A2-07-TABLEAU-CROISE': '1 000 | 300 | 35 % | 20 %',
  'B2-09-A3-01-QUESTION': 'mobile | carte | défectueuse | Rochefort',
  'B2-09-A3-04-EXEMPLE':
    '75 % | 4 % | 14 % | 0,75 | 0,04 | 0,03 | 0,25 | 0,14 | 0,035 | 0,065 | 0,46',
  'B2-09-A2-06-EXERCICE': '40 % | 55 % | 20 %',
  'B2-09-A2-08-CAS-NEUF': '500 | 200 | 62 | 300 | 99',
  'B2-09-A3-05-EXERCICE': '70 % | 4 % | 9 %',
  'B2-09-A3-06-CAS-NEUF': '30 % | 16 % | 5 %',
  'B2-09-A4-06-EXERCICE': '500 | 150 | 100 | 30 | 225 | 60',
  'B2-09-A4-07-CAS-NEUF': '2 000 | 160 | 600 | 48 | 800 | 88',
};

describe('B209-1 · le cours se recalcule', () => {
  fiche.decrireUnCoursPubliable(COURS, { ecrans: 28, minutes: 135 });

  it('propose deux mauvaises réponses au moins à chaque question à choix', () => {
    fiche.attendreDeuxPiegesParVote(VOTES);
  });

  it('recalcule chaque égalité écrite dans le cours', () => {
    relecture.attendreDesEgalitesJustes(COURS_B2_09);
  });

  it('écrit sur chaque écran les nombres que le calcul reprend', () => {
    attendreLesDonnees(COURS_B2_09, DONNEES_DES_ECRANS);
  });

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
    relecture.attendreLesJugements(
      COURS_B2_09,
      JUGEMENTS,
      Object.keys(OUVERTURES),
    );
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

    expect(ecrits.map(relecture.lireLeNombre)).toEqual(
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
      'totaux des deux colonnes redonnent ensemble 1 000.',
    );
    expect(consignes).not.toContain('se prend sur l’effectif de la ligne');
  });

  it('choisit l’écriture de P(D) dont la valeur est la probabilité totale', () => {
    const valeurs = Object.fromEntries(
      choixDe('b2-09-a3-formule').map((choix) => [
        choix,
        relecture.valeurDuCalcul(choix.replace('P(D) = ', '')),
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
