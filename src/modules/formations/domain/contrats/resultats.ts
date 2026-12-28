import type {
  ComptesJalon,
  EtatDeLaSynthese,
  ProgressionEnigme,
  RegleDeNotation,
  ResultatsSeance,
  ResumeBareme,
  StatistiquesSeance,
  TypeQuestion,
  ValeurProduction,
} from './contrat-de-l-api';
import type { AnswerValue } from '../notation/GradingCore';
import type { AnswerRecord as AnswerRecordServi } from '../reponses/IAnswers.repository';
import type {
  RapportQuestion as RapportQuestionServie,
  SyntheseDeSeance,
} from '../bilan/IFormationMailer.port';
import type { ConfusionId } from '../cours/banque/confusions';

export type {
  ComptesJalon,
  ConfusionComptee,
  Decompte,
  ProgressionEnigme,
  ResultatQuestion,
  ResultatsEnDirect,
  ResultatsSeance,
  ResumeBareme,
  ValeurProduction,
} from './contrat-de-l-api';

export type ValeurReponse = AnswerValue | ValeurProduction;

export interface DetailProduction {
  readonly cle: string;
  readonly juste: boolean;
  readonly confusion: ConfusionId | null;
}

export interface AnswerRecord extends Omit<AnswerRecordServi, 'valeur'> {
  valeur: ValeurReponse;
  score: number | null;
  details: readonly DetailProduction[] | null;
}

export interface RapportQuestion extends RapportQuestionServie {
  type: TypeQuestion;
  score: number | null;
}

export type ResultatsDeSeance = SyntheseDeSeance & {
  readonly syntheseParMail: EtatDeLaSynthese | null;
  readonly effacementLe: Date | null;
  readonly resultats: ResultatsSeance;
  readonly statistiques: StatistiquesSeance;
  readonly notation: RegleDeNotation;
  readonly bareme: ResumeBareme;
  readonly jalons: Readonly<Record<string, ComptesJalon>>;
  readonly enigmes: readonly ProgressionEnigme[];
};
