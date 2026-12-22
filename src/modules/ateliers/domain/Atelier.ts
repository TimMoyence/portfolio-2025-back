import type { SupportedLocale } from '../../../common/domain/value-objects/LocaleCode';

interface PieceDeMatiere {
  readonly titre: string;
  readonly texte: string;
  readonly code: boolean;
}

export interface Critere {
  readonly id: string;
  readonly intitule: string;
  readonly attendu: string;
  readonly depart?: string;
  readonly exigeUneLimite?: true;
}

export interface Atelier {
  readonly consigne: string;
  readonly demandeDeDepart?: string;
  readonly matiere: readonly PieceDeMatiere[];
  readonly criteres: readonly Critere[];
  readonly corrige: string;
}

export type AtelierParLangue = Readonly<Record<SupportedLocale, Atelier>>;

export const LONGUEUR_MIN_DE_LA_REPONSE = 40;
export const LONGUEUR_MAX_DE_LA_REPONSE = 2000;
