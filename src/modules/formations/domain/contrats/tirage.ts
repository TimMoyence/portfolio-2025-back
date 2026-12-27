import type { Solution } from '../notation/GradingCore';
import type { CadrageDuRenvoi } from './cours';
import type {
  CoursPublic as CoursPublicActuel,
  EcranPublic as EcranPublicActuel,
} from '../cours/structure/CoursPublic';
import type {
  ExplicationDeCorrection,
  PieceJointeServie,
} from '../cours/structure/Cours';
import type { CorrigeTire, LibellesDesOptions } from '../cours/tirage/Tirage';
import type { CorrigeEcranPresentateur, ReflexionServie } from './deroule';
import type { VotePublic } from './donnees-publiques';

export interface CorrectionServie {
  readonly ecranId: string;
  readonly questions: readonly {
    readonly questionId: string;
    readonly bonneReponse: string;
    readonly optionId: string | null;
  }[];
  readonly corrige: CorrigeEcranPresentateur | null;
  readonly reflexion: ReflexionServie | null;
  readonly explications?: readonly ExplicationDeCorrection[];
}

export interface EcranPublic extends EcranPublicActuel {
  readonly titre: string | null;
  readonly renvoi?: string;
  readonly cadrageDuRenvoi?: CadrageDuRenvoi;
  readonly pieceJointe?: PieceJointeServie;
  readonly ecranCorrige?: string;
  readonly partie?: { readonly rang: number; readonly total: number };
  readonly resoluPar?: readonly string[];
  readonly correction?: CorrectionServie;
}

export interface CoursPublic extends Omit<CoursPublicActuel, 'ecrans'> {
  readonly ecrans: readonly EcranPublic[];
}

export interface CoursPublicCatalogue extends CoursPublic {
  readonly version: number;
  readonly publieLe: string;
}

export interface TirageDuCours {
  readonly sujet: CoursPublic;
  readonly solutions: Readonly<Record<string, Solution>>;
  readonly corriges: Readonly<Record<string, CorrigeTire>>;
  readonly libellesOptions: LibellesDesOptions;
  readonly banque: Readonly<Record<string, VotePublic>>;
}
