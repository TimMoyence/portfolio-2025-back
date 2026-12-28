import type { Modalite } from '../../contrats/contrat-de-l-api';
import {
  mapperAuMoinsUn,
  type AuMoinsUn,
} from '../../../../../common/domain/objets/au-moins-un';
import type { Tolerance } from '../../notation/GradingCore';
import type {
  CadrageDuRenvoi,
  Cours as CoursDuContrat,
  Ecran as EcranDuContrat,
  Question as QuestionDuContrat,
} from '../../contrats/cours';
import type { Tirage } from '../tirage/Aleatoire';
import type { ConceptId } from '../banque/concepts';
import type { ConfusionId } from '../banque/confusions';
import type { ProprietesRecit } from '../stockage/ProprietesStockees';

interface QuestionLibre {
  readonly id: string;
  readonly question: string;
  readonly placeholder?: string;
}

interface PiegeNumerique<D> {
  readonly confusion: ConfusionId;
  readonly valeur: (donnees: D) => number;
  readonly indice?: string;
}

interface PiegeVote<D> {
  readonly confusion: ConfusionId;
  readonly libelle: (donnees: D) => string;
  readonly optionId?: (donnees: D) => string;
  readonly indice?: string;
}

interface DefinitionCommune<D> {
  readonly id: string;
  readonly concept: ConceptId;
  readonly noteCompte: boolean;
  readonly donnees: (tirage: Tirage) => D;
  readonly enonce: (donnees: D) => string;
}

export interface DefinitionNumerique<D> extends DefinitionCommune<D> {
  readonly unite: string | null;
  readonly solution: (donnees: D) => number;
  readonly tolerance: Tolerance;
  readonly pieges: AuMoinsUn<PiegeNumerique<D>>;
}

export interface DefinitionVote<D> extends DefinitionCommune<D> {
  readonly bonne: (donnees: D) => string;
  readonly bonneLibelle?: (donnees: D) => string;
  readonly pieges: AuMoinsUn<PiegeVote<D>>;
}

interface QuestionNumeriqueTiree {
  readonly type: 'numeric';
  readonly enonce: string;
  readonly unite: string | null;
  readonly solution: number;
  readonly pieges: readonly {
    readonly confusion: ConfusionId;
    readonly valeur: number;
    readonly indice?: string;
  }[];
}

export interface QuestionVoteTiree {
  readonly type: 'vote';
  readonly enonce: string;
  readonly bonne: string;
  readonly bonneLibelle?: string;
  readonly pieges: readonly {
    readonly confusion: ConfusionId;
    readonly libelle: string;
    readonly optionId?: string;
    readonly indice?: string;
  }[];
}

interface QuestionCommune {
  readonly id: string;
  readonly concept: ConceptId;
  readonly noteCompte: boolean;
  readonly confusions: AuMoinsUn<ConfusionId>;
}

export interface QuestionNumerique extends QuestionCommune {
  readonly type: 'numeric';
  readonly tolerance: Tolerance;
  readonly generer: (tirage: Tirage) => QuestionNumeriqueTiree;
  readonly formePubliee?: string;
}

export interface QuestionVote extends QuestionCommune {
  readonly type: 'vote';
  readonly generer: (tirage: Tirage) => QuestionVoteTiree;
  readonly segments?: readonly string[];
}

function confusionsDe<P extends { readonly confusion: ConfusionId }>(
  pieges: AuMoinsUn<P>,
): AuMoinsUn<ConfusionId> {
  return mapperAuMoinsUn(pieges, (piege) => piege.confusion);
}

function questionTiree<D, T>(
  definition: DefinitionCommune<D> & {
    readonly pieges: AuMoinsUn<{ readonly confusion: ConfusionId }>;
  },
  tirer: (donnees: D) => T,
): QuestionCommune & { readonly generer: (tirage: Tirage) => T } {
  return {
    id: definition.id,
    concept: definition.concept,
    noteCompte: definition.noteCompte,
    confusions: confusionsDe(definition.pieges),
    generer: (tirage) => tirer(definition.donnees(tirage)),
  };
}

export function questionNumerique<D>(
  definition: DefinitionNumerique<D>,
): QuestionNumerique {
  return {
    ...questionTiree<D, QuestionNumeriqueTiree>(definition, (donnees) => ({
      type: 'numeric',
      enonce: definition.enonce(donnees),
      unite: definition.unite,
      solution: definition.solution(donnees),
      pieges: definition.pieges.map((piege) => ({
        confusion: piege.confusion,
        valeur: piege.valeur(donnees),
        indice: piege.indice,
      })),
    })),
    type: 'numeric',
    tolerance: definition.tolerance,
  };
}

export function questionVote<D>(definition: DefinitionVote<D>): QuestionVote {
  return {
    ...questionTiree<D, QuestionVoteTiree>(definition, (donnees) => ({
      type: 'vote',
      enonce: definition.enonce(donnees),
      bonne: definition.bonne(donnees),
      bonneLibelle: definition.bonneLibelle?.(donnees),
      pieges: definition.pieges.map((piege) => ({
        confusion: piege.confusion,
        libelle: piege.libelle(donnees),
        optionId: piege.optionId?.(donnees),
        indice: piege.indice,
      })),
    })),
    type: 'vote',
  };
}

interface ParametreCurseur {
  readonly cle: string;
  readonly libelle: string;
  readonly min: number;
  readonly max: number;
  readonly pas: number;
  readonly defaut: number;
}

interface EtapeDeMachine {
  readonly libelle: string;
  readonly calcul: string;
}

export type CasProfessionnel = {
  readonly metier: string;
  readonly situation: string;
  readonly geste: string | null;
  readonly consequence: string | null;
  readonly questionsLibres?: AuMoinsUn<QuestionLibre>;
};

interface ProprietesDesExpositionsHistoriques {
  readonly 'fp-story': ProprietesRecit;
  readonly 'fp-pro': CasProfessionnel;
  readonly 'fp-concept4': {
    readonly parametres: AuMoinsUn<ParametreCurseur>;
    readonly formuleLatexSimplifie: string;
    readonly calcul: string;
    readonly phrase: string;
    readonly etapes?: AuMoinsUn<EtapeDeMachine>;
  };
  readonly 'fp-plot': {
    readonly titre?: string;
    readonly source?: string;
    readonly abscisse: {
      readonly libelle: string;
      readonly min: number;
      readonly max: number;
    };
    readonly ordonnee: string;
    readonly parametres: readonly ParametreCurseur[];
    readonly series: AuMoinsUn<{
      readonly id: string;
      readonly libelle: string;
      readonly trait: 'plein' | 'tirets';
      readonly calcul: string;
    }>;
  };
}

export interface SocleHistorique extends ReglagesDEcran {
  readonly id: string;
  readonly dureeMinutes: number;
  readonly concepts: AuMoinsUn<ConceptId>;
  readonly notes: string;
}

export interface ReglagesDEcran {
  readonly modalite?: Modalite;
  readonly renvoi?: string;
  readonly cadrageDuRenvoi?: CadrageDuRenvoi;
  readonly correctionSurPlace?: CorrectionSurPlace;
  readonly pieceJointe?: PieceJointe;
}

interface PieceJointePublique {
  readonly libelle: string;
  readonly fichier: string;
}

export interface PieceJointeReservee {
  readonly libelle: string;
  readonly classeur: string;
  readonly reprend: readonly string[];
}

export type PieceJointe = PieceJointePublique | PieceJointeReservee;

interface PieceJointeServieEnSeance {
  readonly libelle: string;
  readonly reservee: true;
}

export type PieceJointeServie = PieceJointePublique | PieceJointeServieEnSeance;

export function estReservee(
  pieceJointe: PieceJointe,
): pieceJointe is PieceJointeReservee {
  return 'classeur' in pieceJointe;
}

export interface ExplicationDeCorrection {
  readonly reference: string;
  readonly texte: string;
}

export interface CorrectionSurPlace {
  readonly explications: AuMoinsUn<ExplicationDeCorrection>;
}

type BriqueDExpositionHistorique = keyof ProprietesDesExpositionsHistoriques;

export type Ecran = {
  [B in BriqueDExpositionHistorique]: SocleHistorique & {
    readonly brique: B;
    readonly proprietes: ProprietesDesExpositionsHistoriques[B];
  };
}[BriqueDExpositionHistorique];

export const GABARITS = ['v3', 'b3', 'v4', 'epreuve'] as const;
export type Gabarit = (typeof GABARITS)[number];

export interface Cours {
  readonly slug: string;
  readonly titre: string;
  readonly niveau: string;
  readonly gabarit?: Gabarit;
  readonly dureeMinutes: number;
  readonly concepts: AuMoinsUn<ConceptId>;
  readonly ecrans: AuMoinsUn<Ecran>;
  readonly remediations: Readonly<Partial<Record<ConfusionId, string>>>;
}

interface Recit<P> {
  readonly brique: 'fp-story';
  readonly proprietes: { readonly presentation?: P };
}

type EcranDeBrique<P> = Recit<P> | { readonly brique: string };

const estUnRecit = <P>(ecran: EcranDeBrique<P>): ecran is Recit<P> =>
  ecran.brique === 'fp-story';

export function presentationDe<P>(ecran: EcranDeBrique<P>): P | null {
  return estUnRecit(ecran) ? (ecran.proprietes.presentation ?? null) : null;
}

export function estInteractif(ecran: EcranDuContrat): boolean {
  switch (ecran.brique) {
    case 'fp-story':
      return ecran.proprietes.presentation?.renderer === 'reflection';
    case 'fp-pro':
      return ecran.proprietes.questionsLibres !== undefined;
    case 'fp-worked':
      return ecran.proprietes.pilote !== true;
    case 'fp-concept4':
    case 'fp-plot':
    case 'fp-pulse':
      return false;
    default:
      return true;
  }
}

export function questionsDe(
  ecran: EcranDuContrat,
): readonly QuestionDuContrat[] {
  switch (ecran.brique) {
    case 'questionnaire':
      return ecran.questions;
    case 'fp-vote':
      return ecran.questionJumelle === undefined
        ? [ecran.question]
        : [ecran.question, ecran.questionJumelle];
    case 'fp-numeric':
    case 'fp-recall':
      return [ecran.question];
    case 'fp-cardsort':
    case 'fp-sheet':
    case 'fp-table-build':
      return [ecran.production];
    case 'fp-escape':
      return ecran.enigmes;
    case 'fp-spaced':
      return ecran.banque;
    default:
      return [];
  }
}

export function questionsDuCours(
  cours: CoursDuContrat,
): readonly QuestionDuContrat[] {
  return cours.ecrans.flatMap((ecran) => questionsDe(ecran));
}
