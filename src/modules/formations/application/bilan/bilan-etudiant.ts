import type { CorrectionDuPoste } from '../../domain/cours/correction/RetourEtudiant';

export interface QuestionDuBilan extends CorrectionDuPoste {
  readonly questionId: string;
  readonly enonce: string;
  readonly mention: string | null;
  readonly aReprendre: boolean;
}

export interface BilanEtudiant {
  readonly cours: string;
  readonly acquis: readonly QuestionDuBilan[];
  readonly aRevoir: readonly QuestionDuBilan[];
  readonly aVenir: readonly QuestionDuBilan[];
  readonly sansReponse: readonly QuestionDuBilan[];
}
