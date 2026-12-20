interface CritereJuge {
  readonly id: string;
  readonly intitule: string;
}

export type AvisSurUnCritere = CritereJuge &
  (
    | { readonly etat: 'reussi'; readonly citation: string }
    | { readonly etat: 'a_revoir'; readonly conseil: string }
    | { readonly etat: 'a_verifier' }
  );

export type EtatDUnCritere = AvisSurUnCritere['etat'];

export interface JugementDUnCritere {
  readonly critere: string;
  readonly rempli: boolean;
  readonly citation: string;
  readonly conseil: string;
}

export interface CorrectionRendue {
  readonly statut: 'corrigee';
  readonly criteres: readonly AvisSurUnCritere[];
  readonly passagesEcartes: readonly string[];
}

interface CorrectionIndisponible {
  readonly statut: 'indisponible';
}

export type Correction = CorrectionRendue | CorrectionIndisponible;
