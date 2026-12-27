import { z } from 'zod';
import { lienHttps } from '../../../../../common/domain/liens/lien-web';
import {
  mapperAuMoinsUn,
  type AuMoinsUn,
} from '../../../../../common/domain/objets/au-moins-un';
import { sansLesCles } from '../../../../../common/domain/objets/sans-les-cles';
import {
  DIFFUSIONS,
  type Cours,
  type Diffusion,
  type Ecran,
  type MediaCatalogue,
  type QuestionProduction,
} from '../../contrats/cours';
import type { ConfusionId } from '../banque/confusions';
import { confusionsDuCorrige } from './CorrigeStocke';
import {
  GABARITS,
  presentationDe,
  questionsDe,
  type ReglagesDEcran,
} from '../structure/Cours';
import {
  PROPRIETES_STOCKEES,
  type ProductionStockee,
} from './ProprietesStockees';
import { questionDeNumerique, questionDeVote } from './QuestionStockee';
import {
  auMoinsUn,
  concepts,
  confusion,
  doublonsDe,
  media,
  signalerDoublons,
  signaleurDe,
  texte,
} from './SchemasCommuns';

const LONGUEUR_MAX_IDENTIFIANT_D_ECRAN = 120;
const LONGUEUR_MAX_TITRE = 120;
export const DIFFUSION_PAR_DEFAUT: Diffusion = 'seance';

export class ContenuDeCoursInvalideError extends Error {
  constructor(slug: string, origine: string, detail: string) {
    super(`Contenu du cours ${slug} ${origine} invalide :\n${detail}`);
    this.name = 'ContenuDeCoursInvalideError';
  }
}

export interface EcranDeCoursBrut {
  readonly screenId: string;
  readonly brique: string;
  readonly titre?: string | null;
  readonly diffusion?: string;
  readonly dureeMinutes: number;
  readonly concepts: readonly string[];
  readonly notes: string;
  readonly proprietes: Readonly<Record<string, unknown>>;
}

export interface ContenuAPublier {
  readonly slug: string;
  readonly titre: string;
  readonly niveau: string;
  readonly gabarit?: string;
  readonly dureeMinutes: number;
  readonly concepts: readonly string[];
  readonly remediations?: Readonly<Record<string, unknown>>;
  readonly medias?: readonly unknown[];
  readonly ecrans: readonly EcranDeCoursBrut[];
}

export interface ContenuDeCoursBrut extends ContenuAPublier {
  readonly version: number;
}

type BriqueStockee = keyof typeof PROPRIETES_STOCKEES;

const duree = z.number().int().positive();

function schemaDEcran<B extends BriqueStockee>(brique: B) {
  return z
    .object({
      screenId: texte.max(LONGUEUR_MAX_IDENTIFIANT_D_ECRAN),
      brique: z.literal(brique),
      titre: texte.max(LONGUEUR_MAX_TITRE).nullable().optional(),
      diffusion: z.enum(DIFFUSIONS).optional(),
      dureeMinutes: duree,
      concepts,
      notes: z.string(),
      proprietes: PROPRIETES_STOCKEES[brique],
    })
    .strict();
}

const ecranStocke = z
  .discriminatedUnion('brique', [
    schemaDEcran('fp-story'),
    schemaDEcran('fp-pro'),
    schemaDEcran('fp-worked'),
    schemaDEcran('fp-concept4'),
    schemaDEcran('fp-plot'),
    schemaDEcran('fp-pulse'),
    schemaDEcran('fp-challenge'),
    schemaDEcran('fp-cardsort'),
    schemaDEcran('fp-sheet'),
    schemaDEcran('fp-table-build'),
    schemaDEcran('fp-escape'),
    schemaDEcran('fp-spaced'),
    schemaDEcran('fp-numeric'),
    schemaDEcran('fp-vote'),
    schemaDEcran('fp-recall'),
    schemaDEcran('questionnaire'),
  ])
  .superRefine((ecran, contexte) => {
    const presentation = presentationDe(ecran);
    if (presentation !== null && presentation.screenId !== ecran.screenId) {
      signaleurDe(contexte)(
        ['proprietes', 'presentation', 'screenId'],
        `présentation rattachée à ${presentation.screenId} et non à ${ecran.screenId}`,
      );
    }
  });

type EcranStocke = z.output<typeof ecranStocke>;

const mediaCatalogue = z
  .object({
    id: texte,
    chemins: auMoinsUn(media),
    pageSource: lienHttps.nullable(),
    auteur: texte,
    date: texte,
    licence: texte,
    attribution: texte,
    nombres: z.array(texte).optional(),
  })
  .strict() satisfies z.ZodType<MediaCatalogue>;

function estGraphiqueSansDescription(ecran: EcranStocke): boolean {
  const presentation = presentationDe(ecran);
  return (
    presentation?.renderer === 'chart' &&
    presentation.props.description === undefined
  );
}

function porteUnSeuilDeReussite(ecran: EcranStocke): boolean {
  switch (ecran.brique) {
    case 'fp-cardsort':
    case 'fp-sheet':
    case 'fp-table-build':
      return ecran.proprietes.questions[0].corrige.seuilReussite !== undefined;
    default:
      return false;
  }
}

function controlerChampsPublics(
  { ecrans }: { readonly ecrans: readonly EcranStocke[] },
  contexte: z.RefinementCtx,
): void {
  ecrans.forEach((ecran, rang) => {
    const signaler = signaleurDe(contexte, ['ecrans', rang]);
    if (ecran.titre === undefined || ecran.titre === null) {
      signaler(['titre'], 'titre public obligatoire');
    }
    if (ecran.diffusion === undefined) {
      signaler(['diffusion'], 'diffusion explicite obligatoire');
    }
    if (estGraphiqueSansDescription(ecran)) {
      signaler(
        ['proprietes', 'presentation', 'props', 'description'],
        'description textuelle obligatoire pour un graphique',
      );
    }
    if (porteUnSeuilDeReussite(ecran)) {
      signaler(
        ['proprietes', 'questions', 0, 'corrige', 'seuilReussite'],
        'seuil de réussite retiré : une production n’est juste que toute juste',
      );
    }
  });
}

export const coursStocke = z
  .object({
    slug: texte,
    titre: texte,
    niveau: texte,
    gabarit: z.enum(GABARITS).optional(),
    dureeMinutes: duree,
    concepts,
    remediations: z.partialRecord(confusion, texte).optional(),
    medias: z.array(mediaCatalogue).optional(),
    ecrans: auMoinsUn(ecranStocke),
  })
  .strict()
  .superRefine((cours, contexte) => {
    signalerDoublons(
      cours.ecrans.map((ecran) => ecran.screenId),
      ['ecrans'],
      signaleurDe(contexte),
    );
  });

const coursAPublier = coursStocke.superRefine(controlerChampsPublics);

export type ContenuDeCours = z.input<typeof coursStocke>;

function versProduction(stockee: ProductionStockee): QuestionProduction {
  const [premiere, ...suite] = confusionsDuCorrige(stockee.corrige);
  const confusions: AuMoinsUn<ConfusionId> = [premiere, ...suite];
  return {
    id: stockee.id,
    type: stockee.type,
    concept: stockee.concept,
    noteCompte: stockee.noteCompte,
    confusions,
    corrige: stockee.corrige,
  };
}

interface SocleDEcran extends ReglagesDEcran {
  readonly id: string;
  readonly titre: string | null;
  readonly diffusion: Diffusion;
  readonly dureeMinutes: number;
  readonly concepts: Ecran['concepts'];
  readonly notes: string;
}

const CLES_COMMUNES: readonly string[] = [
  'modalite',
  'renvoi',
  'cadrageDuRenvoi',
  'correctionSurPlace',
  'pieceJointe',
];

type BriqueDExposition =
  | 'fp-pro'
  | 'fp-concept4'
  | 'fp-plot'
  | 'fp-worked'
  | 'fp-pulse';

type BriqueDeProductionUnique = 'fp-cardsort' | 'fp-sheet' | 'fp-table-build';

function socleDe(
  ecran: EcranStocke,
  {
    modalite,
    renvoi,
    cadrageDuRenvoi,
    correctionSurPlace,
    pieceJointe,
  }: ReglagesDEcran,
): SocleDEcran {
  return {
    id: ecran.screenId,
    titre: ecran.titre ?? null,
    diffusion: ecran.diffusion ?? DIFFUSION_PAR_DEFAUT,
    dureeMinutes: ecran.dureeMinutes,
    concepts: ecran.concepts,
    notes: ecran.notes,
    ...(modalite === undefined ? {} : { modalite }),
    ...(renvoi === undefined ? {} : { renvoi }),
    ...(cadrageDuRenvoi === undefined ? {} : { cadrageDuRenvoi }),
    ...(correctionSurPlace === undefined ? {} : { correctionSurPlace }),
    ...(pieceJointe === undefined ? {} : { pieceJointe }),
  };
}

function versExposition(
  ecran: Extract<EcranStocke, { readonly brique: BriqueDExposition }>,
  socle: SocleDEcran,
): Ecran {
  const proprietes = sansLesCles(ecran.proprietes, CLES_COMMUNES);
  return { ...socle, brique: ecran.brique, proprietes } as Ecran;
}

function versProductionUnique(
  ecran: Extract<EcranStocke, { readonly brique: BriqueDeProductionUnique }>,
  socle: SocleDEcran,
): Ecran {
  return {
    ...socle,
    brique: ecran.brique,
    proprietes: { plan: ecran.proprietes.plan },
    production: versProduction(ecran.proprietes.questions[0]),
  } as Ecran;
}

function seuilDe(seuil: number | undefined): { readonly seuil?: number } {
  return seuil === undefined ? {} : { seuil };
}

function versEcranDeRecit(
  ecran: Extract<EcranStocke, { readonly brique: 'fp-story' }>,
): Ecran {
  const { modalite, renvoi, cadrageDuRenvoi, pieceJointe, ...proprietes } =
    ecran.proprietes;
  return {
    ...socleDe(ecran, { modalite, renvoi, cadrageDuRenvoi, pieceJointe }),
    brique: ecran.brique,
    proprietes,
  };
}

function versEcranDeVote(
  ecran: Extract<EcranStocke, { readonly brique: 'fp-vote' }>,
  socle: SocleDEcran,
): Ecran {
  const [principale, jumelle] = ecran.proprietes.questions;
  return {
    ...socle,
    brique: ecran.brique,
    question: questionDeVote(principale),
    ...(jumelle === undefined
      ? {}
      : { questionJumelle: questionDeVote(jumelle) }),
    ...seuilDe(ecran.proprietes.seuil),
  };
}

function versEcranDeQuestionnaire(
  ecran: Extract<EcranStocke, { readonly brique: 'questionnaire' }>,
  socle: SocleDEcran,
): Ecran {
  return {
    ...socle,
    brique: ecran.brique,
    intitule: ecran.proprietes.intitule,
    ...(ecran.proprietes.consigne === undefined
      ? {}
      : { consigne: ecran.proprietes.consigne }),
    regime: ecran.proprietes.regime,
    ordre: ecran.proprietes.ordre,
    questions: mapperAuMoinsUn(ecran.proprietes.questions, (question) =>
      question.type === 'vote'
        ? questionDeVote(question)
        : questionDeNumerique(question),
    ),
  };
}

function versEcranDeRappel(
  ecran: Extract<EcranStocke, { readonly brique: 'fp-spaced' }>,
  socle: SocleDEcran,
): Ecran {
  return {
    ...socle,
    brique: ecran.brique,
    proprietes: { rappel: ecran.proprietes.rappel },
    banque: mapperAuMoinsUn(ecran.proprietes.banque.questions, questionDeVote),
    obligatoires: ecran.proprietes.banque.obligatoires,
  };
}

function versEcran(ecran: EcranStocke): Ecran {
  if (ecran.brique === 'fp-story') {
    return versEcranDeRecit(ecran);
  }
  const socle = socleDe(ecran, ecran.proprietes);
  switch (ecran.brique) {
    case 'fp-pro':
    case 'fp-concept4':
    case 'fp-plot':
    case 'fp-worked':
    case 'fp-pulse':
      return versExposition(ecran, socle);
    case 'fp-challenge':
      return {
        ...socle,
        brique: ecran.brique,
        proprietes: { probleme: ecran.proprietes.probleme },
        defi: ecran.proprietes.corrige,
      };
    case 'fp-cardsort':
    case 'fp-sheet':
    case 'fp-table-build':
      return versProductionUnique(ecran, socle);
    case 'fp-escape':
      return {
        ...socle,
        brique: ecran.brique,
        proprietes: { parcours: ecran.proprietes.parcours },
        enigmes: mapperAuMoinsUn(ecran.proprietes.questions, versProduction),
      };
    case 'fp-spaced':
      return versEcranDeRappel(ecran, socle);
    case 'fp-numeric':
      return {
        ...socle,
        brique: ecran.brique,
        question: questionDeNumerique(ecran.proprietes.questions[0]),
        ...seuilDe(ecran.proprietes.seuil),
      };
    case 'fp-vote':
      return versEcranDeVote(ecran, socle);
    case 'fp-recall':
      return {
        ...socle,
        brique: ecran.brique,
        question: questionDeVote(ecran.proprietes.questions[0]),
        delaiMs: ecran.proprietes.delaiMs,
        ...(ecran.proprietes.consigne === undefined
          ? {}
          : { consigne: ecran.proprietes.consigne }),
        ...seuilDe(ecran.proprietes.seuil),
      };
    case 'questionnaire':
      return versEcranDeQuestionnaire(ecran, socle);
    default:
      return ecran satisfies never;
  }
}

function lire(
  schema: typeof coursStocke,
  contenu: ContenuAPublier,
  origine: string,
): Cours {
  const lecture = schema.safeParse(contenu);
  if (!lecture.success) {
    throw new ContenuDeCoursInvalideError(
      contenu.slug,
      origine,
      z.prettifyError(lecture.error),
    );
  }
  const stocke = lecture.data;
  const cours: Cours = {
    slug: stocke.slug,
    titre: stocke.titre,
    niveau: stocke.niveau,
    ...(stocke.gabarit === undefined ? {} : { gabarit: stocke.gabarit }),
    dureeMinutes: stocke.dureeMinutes,
    concepts: stocke.concepts,
    ecrans: mapperAuMoinsUn(stocke.ecrans, versEcran),
    remediations: stocke.remediations ?? {},
    medias: stocke.medias ?? [],
  };
  const doublons = doublonsDe(
    cours.ecrans.flatMap((ecran) =>
      questionsDe(ecran).map((question) => question.id),
    ),
  );
  if (doublons.length > 0) {
    throw new ContenuDeCoursInvalideError(
      contenu.slug,
      origine,
      `questions en double : ${doublons.join(', ')}`,
    );
  }
  return cours;
}

const triDUneVersionPassee = z.looseObject({
  plan: z.looseObject({
    categories: z.array(z.looseObject({ id: z.string() })),
  }),
  questions: z.tuple([
    z.looseObject({
      corrige: z.looseObject({
        attendus: z.array(
          z.looseObject({
            categorieId: z.string(),
            confusionSiErreur: z.string(),
          }),
        ),
      }),
    }),
  ]),
});

function avecLesPiegesDUneVersionPassee(
  ecran: EcranDeCoursBrut,
): EcranDeCoursBrut {
  const lecture =
    ecran.brique === 'fp-cardsort'
      ? triDUneVersionPassee.safeParse(ecran.proprietes)
      : null;
  if (lecture?.success !== true) {
    return ecran;
  }
  const {
    plan,
    questions: [question],
  } = lecture.data;
  const attendus = question.corrige.attendus.map(
    ({ confusionSiErreur, ...attendu }) => ({
      ...attendu,
      pieges: plan.categories
        .filter(({ id }) => id !== attendu.categorieId)
        .map(({ id }) => ({ categorieId: id, confusion: confusionSiErreur })),
    }),
  );
  return {
    ...ecran,
    proprietes: {
      ...lecture.data,
      questions: [{ ...question, corrige: { ...question.corrige, attendus } }],
    },
  };
}

const leconDUneVersionPassee = z.looseObject({
  presentation: z.looseObject({
    renderer: z.literal('lesson'),
    props: z.looseObject({
      blocks: z.array(z.looseObject({ kind: z.string() })),
    }),
  }),
});

function avecLEncadreDesPiegesDUneVersionPassee(
  ecran: EcranDeCoursBrut,
): EcranDeCoursBrut {
  const lecture =
    ecran.brique === 'fp-story'
      ? leconDUneVersionPassee.safeParse(ecran.proprietes)
      : null;
  if (lecture?.success !== true) {
    return ecran;
  }
  const { presentation } = lecture.data;
  const blocks = presentation.props.blocks.map((bloc) =>
    bloc.kind === 'exam' ? { ...bloc, kind: 'piege' } : bloc,
  );
  return {
    ...ecran,
    proprietes: {
      ...lecture.data,
      presentation: {
        ...presentation,
        props: { ...presentation.props, blocks },
      },
    },
  };
}

function sansLeGuideDUneVersionPassee(
  ecran: EcranDeCoursBrut,
): EcranDeCoursBrut {
  if (!Object.hasOwn(ecran.proprietes, 'guide')) {
    return ecran;
  }
  return {
    ...ecran,
    proprietes: sansLesCles(ecran.proprietes, ['guide']),
  };
}

export function lireCoursStocke({
  version,
  ...contenu
}: ContenuDeCoursBrut): Cours {
  return lire(
    coursStocke,
    {
      ...contenu,
      ecrans: contenu.ecrans.map((ecran) =>
        avecLEncadreDesPiegesDUneVersionPassee(
          avecLesPiegesDUneVersionPassee(sansLeGuideDUneVersionPassee(ecran)),
        ),
      ),
    },
    `v${String(version)} en base`,
  );
}

export function lireContenuAPublier(contenu: ContenuAPublier): Cours {
  return lire(coursAPublier, contenu, 'à publier');
}
