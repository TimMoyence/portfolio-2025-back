import type { DetailProduction, ValeurReponse } from '../contrats/resultats';
import type { AnswerValue } from '../notation/GradingCore';

export interface SecondEssai {
  readonly valeur: AnswerValue;
  readonly correcte: boolean;
  readonly misconception: string | null;
}

export interface AnswerRecord {
  id: string;
  sessionId: string;
  participantId: string;
  questionId: string;
  concept: string;
  valeur: ValeurReponse;
  seed: number;
  correcte: boolean;
  misconception: string | null;
  score: number | null;
  details: readonly DetailProduction[] | null;
  dureeMs: number;
  soumisLe: Date;
  secondEssai: SecondEssai | null;
  soumissions: number;
  confusionReprise: string | null;
}

export type CreateAnswerInput = Omit<
  AnswerRecord,
  | 'id'
  | 'soumisLe'
  | 'score'
  | 'details'
  | 'secondEssai'
  | 'soumissions'
  | 'confusionReprise'
> &
  Partial<Pick<AnswerRecord, 'score' | 'details'>>;

export interface IAnswersRepository {
  create(input: CreateAnswerInput): Promise<AnswerRecord>;
  existsFor(participantId: string, questionId: string): Promise<boolean>;
  remplacer(input: CreateAnswerInput, soumissionsMax: number): Promise<boolean>;
  garderSecondEssai(
    participantId: string,
    questionId: string,
    secondEssai: SecondEssai,
  ): Promise<boolean>;
  garderConfusionReprise(
    participantId: string,
    questionId: string,
    confusion: string,
  ): Promise<void>;
  listBySession(sessionId: string): Promise<readonly AnswerRecord[]>;
  listerDuParticipant(
    sessionId: string,
    participantId: string,
  ): Promise<readonly AnswerRecord[]>;
}
