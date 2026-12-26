import type { SupportedLocale } from '../../../common/domain/value-objects/LocaleCode';
import type { Atelier } from './Atelier';
import type { EtatDUnCritere, JugementDUnCritere } from './Correction';
import type {
  CasRefait,
  CompteDUnAtelier,
  CompteDUneQuestion,
} from './progres/Progres';

export const CORRECTEUR_D_ATELIER = Symbol('CORRECTEUR_D_ATELIER');
export const CORRECTIONS_REPOSITORY = Symbol('CORRECTIONS_REPOSITORY');
export const DIFFICULTE_DE_L_EPREUVE = Symbol('DIFFICULTE_DE_L_EPREUVE');

export interface CorrecteurDAtelier {
  juger(
    atelier: Atelier,
    langue: SupportedLocale,
    reponse: string,
  ): Promise<readonly JugementDUnCritere[]>;
}

export interface CorrectionAGarder {
  readonly atelier: string;
  readonly langue: SupportedLocale;
  readonly jour: string;
  readonly etats: Readonly<Record<string, EtatDUnCritere>>;
}

export interface CorrectionsRepository {
  garder(correction: CorrectionAGarder): Promise<void>;
}

export const PROGRES_REPOSITORY = Symbol('PROGRES_REPOSITORY');

export interface ProgresRepository {
  compter(cas: CasRefait, jour: string): Promise<void>;
  comptesParQuestion(): Promise<readonly CompteDUneQuestion[]>;
  comptesParAtelier(): Promise<readonly CompteDUnAtelier[]>;
}
