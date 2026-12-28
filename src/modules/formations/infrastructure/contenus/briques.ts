import { auCentime } from '../../../../common/domain/nombres/arrondi';
import type { z } from 'zod';
import {
  mapperAuMoinsUn,
  type AuMoinsUn,
  type AuMoinsUnModifiable,
} from '../../../../common/domain/objets/au-moins-un';
import { somme } from '../../../../common/domain/nombres/statistiques';
import type { ConceptId } from '../../domain/cours/banque/concepts';
import type { ConfusionId } from '../../domain/cours/banque/confusions';
import type { ContenuDeCours } from '../../domain/cours/stockage/CoursStocke';
import {
  slugOption,
  type numeriqueStockee,
  type voteStocke,
} from '../../domain/cours/stockage/QuestionStockee';

type EcranDuCours = ContenuDeCours['ecrans'][number];
type MediasDuCours = NonNullable<ContenuDeCours['medias']>;
export type Acte = [EcranDuCours, ...EcranDuCours[]];
export type EcranDeRecit = Extract<
  EcranDuCours,
  { readonly brique: 'fp-story' }
>;
export type SocleDEcran = Omit<EcranDeRecit, 'brique' | 'proprietes'>;
type SocleNomme = Pick<SocleDEcran, 'screenId' | 'titre' | 'concepts'>;
type ReserveDuRecit = Omit<EcranDeRecit['proprietes'], 'presentation'>;
type EcranDeTri = Extract<EcranDuCours, { readonly brique: 'fp-cardsort' }>;
type ProprietesDeClassement = EcranDeTri['proprietes'];
type CorrectionDeTri = Omit<SocleDEcran, 'diffusion'> & {
  readonly sousTitre: string;
  readonly intitule?: string;
};
type EcranDeRappel = Extract<EcranDuCours, { readonly brique: 'fp-spaced' }>;
type EcranDExemple = Extract<EcranDuCours, { readonly brique: 'fp-worked' }>;
type EcranDePulsation = Extract<EcranDuCours, { readonly brique: 'fp-pulse' }>;
export type VoteDuCours = z.input<typeof voteStocke>;
type NumeriqueDuCours = z.input<typeof numeriqueStockee>;
export type Piege = readonly [string, ConfusionId, string?];
export type PiegeChiffre = readonly [number, ConfusionId, string?];

const avecIndice = (indice?: string) =>
  indice === undefined ? {} : { indice };

export const enPiege = ([valeur, confusion, indice]: PiegeChiffre) => ({
  valeur,
  confusion,
  ...avecIndice(indice),
});
type EcranDeTableau = Extract<
  EcranDuCours,
  { readonly brique: 'fp-table-build' }
>;
export type PlanDeTableau = EcranDeTableau['proprietes']['plan'];
type QuestionDeTableau = EcranDeTableau['proprietes']['questions'][number];
type EcranDeFeuille = Extract<EcranDuCours, { readonly brique: 'fp-sheet' }>;
type QuestionDeFeuille = Extract<
  EcranDeFeuille['proprietes']['questions'][number],
  { readonly type: 'feuille' }
>;

export const TOLERANCE_RELATIVE = {
  type: 'relative',
  valeur: 0.0001,
} as const;
export const TOLERANCE_NULLE = { type: 'absolue', valeur: 0 } as const;
export const A_L_UNITE = { type: 'decimales', valeur: 0 } as const;
export const UNE_DECIMALE = { type: 'decimales', valeur: 1 } as const;
export const DEUX_DECIMALES = { type: 'decimales', valeur: 2 } as const;
export const TROIS_DECIMALES = { type: 'decimales', valeur: 3 } as const;

export function puces(...lignes: readonly string[]): string {
  return lignes
    .filter((ligne) => ligne !== '')
    .map((ligne) => `• ${ligne}`)
    .join('\n');
}

type SocleDuVote = Pick<
  SocleDEcran,
  'screenId' | 'titre' | 'dureeMinutes' | 'concepts' | 'notes'
>;

export interface PieceReservee {
  readonly libelle: string;
  readonly classeur: string;
  readonly reprend: string[];
}

type EcranDeVote = Extract<EcranDuCours, { readonly brique: 'fp-vote' }>;

export function voteQuiOuvre(
  socle: SocleDuVote,
  questions: EcranDeVote['proprietes']['questions'],
  pieceJointe?: PieceReservee,
): EcranDuCours {
  return {
    ...socle,
    diffusion: 'seance',
    brique: 'fp-vote',
    proprietes: {
      modalite: 'solo',
      ...(pieceJointe === undefined ? {} : { pieceJointe }),
      questions,
    },
  };
}

export function pulsation(
  { screenId, titre, concepts }: SocleNomme,
  sondage: EcranDePulsation['proprietes']['sondage'],
  ...notesDuJalon: string[]
): EcranDePulsation {
  return {
    screenId,
    titre,
    diffusion: 'seance',
    brique: 'fp-pulse',
    dureeMinutes: 1,
    concepts,
    notes: puces(...notesDuJalon),
    proprietes: { sondage },
  };
}

function option(
  libelle: string,
  confusion: ConfusionId | null,
  indice?: string,
) {
  return {
    id: slugOption(libelle),
    libelle,
    confusion,
    ...avecIndice(indice),
  };
}

export function vote(
  id: string,
  concept: ConceptId,
  noteCompte: boolean,
  enonce: string,
  bonne: string,
  pieges: AuMoinsUnModifiable<Piege>,
  segments: readonly string[] = [],
): VoteDuCours {
  const [premier, ...suite] = pieges;
  return {
    type: 'vote',
    id,
    concept,
    noteCompte,
    enonce,
    options: [
      option(bonne, null),
      option(...premier),
      ...suite.map((piege) => option(...piege)),
    ],
    segments: [...segments],
  };
}

export function numerique(
  id: string,
  concept: ConceptId,
  enonce: string,
  unite: string | null,
  solution: number,
  tolerance: NumeriqueDuCours['tolerance'],
  formePubliee: string,
  pieges: AuMoinsUnModifiable<PiegeChiffre>,
): NumeriqueDuCours {
  return {
    type: 'numeric',
    id,
    concept,
    noteCompte: true,
    enonce,
    unite,
    solution,
    tolerance,
    formePubliee,
    pieges: mapperAuMoinsUn(pieges, enPiege),
  };
}

export function ecranV2(
  socle: SocleDEcran,
  renderer: string,
  props: Readonly<Record<string, unknown>>,
  reserve: ReserveDuRecit = {},
): EcranDeRecit {
  return {
    ...socle,
    brique: 'fp-story',
    proprietes: {
      presentation: { version: 2, screenId: socle.screenId, renderer, props },
      ...reserve,
    },
  };
}

interface CarteRangee {
  readonly id: string;
  readonly libelle: string;
  readonly categorie: string;
  readonly confusions: Readonly<Partial<Record<string, ConfusionId>>>;
  readonly justification: string;
}

type Carte<C extends string> = {
  readonly [K in C]: Omit<CarteRangee, 'categorie' | 'confusions'> & {
    readonly categorie: K;
    readonly confusions: Readonly<Record<Exclude<C, K>, ConfusionId>>;
  };
}[C];

export function classement<C extends string>(
  plan: {
    readonly id: string;
    readonly intitule: string;
    readonly dureeJeuMs?: number;
  },
  concept: ConceptId,
  categories: AuMoinsUnModifiable<readonly [C, string]>,
  cartes: AuMoinsUnModifiable<NoInfer<Carte<C>>>,
): Pick<ProprietesDeClassement, 'plan' | 'questions'> {
  const rangees: AuMoinsUn<CarteRangee> = cartes;
  return {
    plan: {
      ...plan,
      cartes: mapperAuMoinsUn(rangees, (carte) => ({
        id: carte.id,
        libelle: carte.libelle,
      })),
      categories: mapperAuMoinsUn(categories, ([id, libelle]) => ({
        id,
        libelle,
      })),
    },
    questions: [
      {
        type: 'classement',
        id: plan.id,
        concept,
        noteCompte: true,
        corrige: {
          type: 'classement',
          attendus: mapperAuMoinsUn(rangees, (carte) => ({
            carteId: carte.id,
            categorieId: carte.categorie,
            pieges: categories.flatMap(([id]) => {
              const confusion = carte.confusions[id];
              return confusion === undefined
                ? []
                : [{ categorieId: id, confusion }];
            }),
            justification: carte.justification,
          })),
        },
      },
    ],
  };
}

export function suiviDeSaCorrection(
  { sousTitre, intitule = 'Correction du tri', ...socle }: CorrectionDeTri,
  tri: EcranDeTri,
): [EcranDeTri, EcranDeRecit] {
  const {
    plan,
    questions: [{ corrige }],
  } = tri.proprietes;
  const attendus = new Map(
    corrige.attendus.map((attendu) => [attendu.carteId, attendu]),
  );
  return [
    tri,
    ecranV2({ ...socle, diffusion: 'seance' }, 'sort-review', {
      title: intitule,
      subtitle: sousTitre,
      source: { screenId: tri.screenId, sortId: plan.id },
      categories: plan.categories.map(({ id, libelle }) => ({
        id,
        label: libelle,
      })),
      cards: plan.cartes.map(({ id, libelle }) => ({
        id,
        label: libelle,
        category: attendus.get(id)?.categorieId,
        justification: attendus.get(id)?.justification,
      })),
    }),
  ];
}

export interface TempsDeCorrection {
  readonly minutes: number;
  readonly notes?: readonly string[];
}

export const CORRECTION_DE_DEUX_MINUTES: TempsDeCorrection = { minutes: 2 };

function suiviesDeLaCorrection(
  notes: string,
  correction: readonly string[] = [],
): string {
  return [notes, puces(...correction)].filter((bloc) => bloc !== '').join('\n');
}

export function corrigeEtapeParEtape(
  exercice: EcranDExemple,
  { minutes, notes }: TempsDeCorrection,
): EcranDExemple {
  return {
    ...exercice,
    dureeMinutes: exercice.dureeMinutes + minutes,
    notes: suiviesDeLaCorrection(exercice.notes, notes),
  };
}

export function exempleGuide(
  {
    screenId,
    titre,
    concepts,
    dureeMinutes,
  }: SocleNomme & Pick<EcranDExemple, 'dureeMinutes'>,
  exemple: EcranDExemple['proprietes']['exemple'],
  ...notes: string[]
): EcranDExemple {
  return corrigeEtapeParEtape(
    {
      screenId,
      titre,
      diffusion: 'seance',
      brique: 'fp-worked',
      dureeMinutes,
      concepts,
      notes: '',
      proprietes: { modalite: 'solo', exemple, etayage: 0 },
    },
    { minutes: CORRECTION_DE_DEUX_MINUTES.minutes, notes },
  );
}

export function corrigeSurPlace<E extends EcranDuCours>(
  exercice: E,
  { minutes, notes }: TempsDeCorrection,
  explications: AuMoinsUnModifiable<readonly [string, string]>,
): E {
  return {
    ...exercice,
    dureeMinutes: exercice.dureeMinutes + minutes,
    notes: suiviesDeLaCorrection(exercice.notes, notes),
    proprietes: {
      ...exercice.proprietes,
      correctionSurPlace: {
        explications: mapperAuMoinsUn(explications, ([reference, texte]) => ({
          reference,
          texte,
        })),
      },
    },
  };
}

export function strategie(id: string, libelle: string, fausse = false) {
  return { id, libelle, fausse };
}

export function attendu(
  reference: string,
  formuleReference: string,
  valeur: number | string,
  forme: 'references' | { readonly memeQue: string },
  pieges: readonly PiegeChiffre[] = [],
  confusionSiErreurFormule: ConfusionId | null = null,
  tolerance:
    | typeof TOLERANCE_RELATIVE
    | typeof TOLERANCE_NULLE
    | typeof DEUX_DECIMALES = TOLERANCE_RELATIVE,
) {
  return {
    reference,
    formuleReference,
    valeur,
    tolerance,
    forme,
    confusionSiErreurFormule,
    pieges: pieges.map(enPiege),
  };
}

export function enigme(
  parcoursId: string,
  rang: number,
  id: string,
  concept: ConceptId,
  valeur: number,
  tolerance: NumeriqueDuCours['tolerance'],
  formePubliee: string,
  fragment: string,
  pieges: AuMoinsUnModifiable<PiegeChiffre>,
) {
  return {
    type: 'enigme' as const,
    id,
    concept,
    noteCompte: false,
    corrige: {
      type: 'enigme' as const,
      parcoursId,
      enigmeId: id,
      rang,
      solution: {
        type: 'nombre' as const,
        valeur,
        tolerance,
        formePubliee,
      },
      fragment,
      pieges: mapperAuMoinsUn(pieges, enPiege),
    },
  };
}

export function rappel(
  id: string,
  concept: ConceptId,
  enonce: string,
  bonne: string,
  pieges: AuMoinsUnModifiable<Piege>,
): VoteDuCours {
  return vote(id, concept, false, enonce, bonne, pieges);
}

const INTITULE_DU_RAPPEL = 'Rappel : de mémoire, sans vos notes';

export function ecranDeRappel(
  { screenId, concepts }: Pick<SocleDEcran, 'screenId' | 'concepts'>,
  notes: readonly string[],
  rappelId: string,
  banque: EcranDeRappel['proprietes']['banque'],
): EcranDeRappel {
  return {
    screenId,
    titre: INTITULE_DU_RAPPEL,
    diffusion: 'seance',
    brique: 'fp-spaced',
    dureeMinutes: 6,
    concepts,
    notes: puces(...notes),
    proprietes: {
      rappel: { id: rappelId, intitule: INTITULE_DU_RAPPEL },
      banque,
    },
  };
}

export function rappelDeToutLeCours(
  socle: Pick<SocleDEcran, 'screenId' | 'concepts'>,
  rappelId: string,
  questions: AuMoinsUnModifiable<VoteDuCours>,
  ...notes: readonly string[]
): EcranDeRappel {
  return ecranDeRappel(socle, notes, rappelId, {
    questions,
    obligatoires: questions.map((question) => question.id),
  });
}

export function ficheMemo(
  { screenId, titre, concepts }: SocleNomme,
  items: readonly unknown[],
): EcranDeRecit {
  return ecranV2(
    {
      screenId,
      titre,
      diffusion: 'catalogue',
      dureeMinutes: 2,
      concepts,
      notes: '',
    },
    'grid',
    {
      title: titre,
      imprimable: true,
      items,
    },
  );
}

export interface ImageDIllustration {
  readonly fichier: string;
  readonly imageAlt: string;
}

export interface ScenePourComprendre extends ImageDIllustration {
  readonly regle: string;
}

const REGLE_DE_LA_NOTION = 'En maths, on écrit : ';

export function ecranDeSchema(
  { screenId, titre, concepts }: SocleNomme,
  renderer: string,
  props: Readonly<Record<string, unknown>>,
  ...notes: readonly string[]
): EcranDeRecit {
  return ecranV2(
    {
      screenId,
      titre,
      diffusion: 'catalogue',
      dureeMinutes: 1,
      concepts,
      notes: puces(...notes),
    },
    renderer,
    props,
  );
}

export function ecranDIllustration(
  socle: SocleNomme,
  dossier: string,
  { fichier, imageAlt }: ImageDIllustration,
  notes: readonly string[],
): EcranDeRecit {
  return ecranDeSchema(
    socle,
    'illustration',
    { image: `${dossier}/${fichier}`, imageAlt },
    ...notes,
  );
}

export const pourComprendreDans =
  (dossier: string) =>
  (
    socle: SocleNomme,
    { fichier, imageAlt, regle }: ScenePourComprendre,
    ...relance: readonly string[]
  ): EcranDeRecit =>
    ecranDeSchema(
      socle,
      'image-left',
      {
        title: socle.titre,
        image: `${dossier}/${fichier}`,
        imageAlt,
        paragraphs: [`${REGLE_DE_LA_NOTION}${regle}`],
      },
      ...relance,
    );

export function mediasDesIllustrations(
  dossier: string,
  illustrations: readonly (readonly [string, string, string])[],
  ...gravures: MediasDuCours
): MediasDuCours {
  return [
    ...illustrations.map(([id, fichier, titre]): MediasDuCours[number] => ({
      id,
      chemins: [`${dossier}/${fichier}`],
      pageSource: null,
      auteur: 'Asili Design',
      date: '2026',
      licence: 'CC BY-SA 4.0',
      attribution: `${titre} · Asili Design, 2026 · CC BY-SA 4.0`,
    })),
    ...gravures,
  ];
}

export function mediasSansNombre(
  dossier: string,
  illustrations: Parameters<typeof mediasDesIllustrations>[1],
  ...gravures: MediasDuCours
): MediasDuCours {
  return [
    ...mediasDesIllustrations(dossier, illustrations).map((media) => ({
      ...media,
      nombres: [],
    })),
    ...gravures,
  ];
}

export function gravureDuDomainePublic({
  id,
  chemin,
  pageSource,
  auteur,
  date,
}: {
  readonly id: string;
  readonly chemin: string;
  readonly pageSource: string;
  readonly auteur: string;
  readonly date: string;
}): MediasDuCours[number] {
  return {
    id,
    chemins: [chemin],
    pageSource,
    auteur,
    date,
    licence: 'domaine public',
    attribution: `${auteur}, ${date} · Wikimedia Commons (domaine public)`,
  };
}

export function controle(reference: string, formuleReference: string) {
  return attendu(
    reference,
    formuleReference,
    1,
    'references',
    [],
    null,
    TOLERANCE_NULLE,
  );
}

export function questionDeTableau(
  id: string,
  concept: ConceptId,
  attendus: QuestionDeTableau['corrige']['attendus'],
  ecartToleree = 0.01,
): QuestionDeTableau {
  return {
    type: 'tableau',
    id,
    concept,
    noteCompte: true,
    corrige: {
      type: 'tableau',
      attendus,
      tolerance: { type: 'absolue', valeur: ecartToleree },
    },
  };
}

export function questionDeFeuille(
  plan: QuestionDeFeuille['corrige']['plan'],
  attendus: QuestionDeFeuille['corrige']['attendus'],
  concept: ConceptId = 'tableur',
): QuestionDeFeuille {
  return {
    type: 'feuille',
    id: plan.id,
    concept,
    noteCompte: true,
    corrige: { type: 'feuille', plan, attendus },
  };
}

export const ETAPE_TRANSFERER = {
  id: 'transferer',
  title: 'Acte 6 · Transférer',
  question: 'Saurez-vous le refaire seul·e ?',
  proof: 'Situation nouvelle, rappel.',
  result: 'Une fiche mémo à garder.',
} as const;

export const COLONNES_DU_DOSSIER = [
  { key: 'rubrique', label: 'Rubrique' },
  { key: 'contenu', label: 'Ce que montre le dossier' },
] as const;

function coursDuNiveau(niveau: string) {
  return (
    actes: AuMoinsUnModifiable<Acte>,
    remediations: ContenuDeCours['remediations'],
    medias: ContenuDeCours['medias'],
    fiche: Pick<ContenuDeCours, 'slug' | 'titre' | 'concepts' | 'gabarit'>,
  ): ContenuDeCours => {
    const [premier, ...suite] = actes;
    const ecrans: ContenuDeCours['ecrans'] = [...premier, ...suite.flat()];
    return {
      ...fiche,
      niveau,
      dureeMinutes: somme(ecrans.map((ecran) => ecran.dureeMinutes)),
      remediations,
      medias,
      ecrans,
    };
  };
}

export const coursB2 = coursDuNiveau('B2');
export const DONNEES_FICTIVES_DU_B2 =
  'Données fictives Atelier Rivage, créées pour ce cours.';
export const coursB1 = coursDuNiveau('B1');

export const figureDeLaColline = (
  racine: number,
  hauteurDuCadre: number,
  description: string,
) => ({
  formula: `f(x) = −x² + ${racine}x`,
  xLabel: 'x',
  yLabel: 'f(x)',
  xRange: [0, racine],
  yRange: [0, hauteurDuCadre],
  points: Array.from({ length: (5 * racine) / 2 + 1 }, (_, rang) => {
    const x = (2 * rang) / 5;
    return { x, y: auCentime(x * (racine - x)) };
  }),
  description,
});
