export const CANAUX_DE_CONTACT = [
  'formulaire',
  'appel',
  'whatsapp',
  'email',
] as const;
export type Canal = (typeof CANAUX_DE_CONTACT)[number];

export type Source = 'qr' | 'lien';

export const DUREE_MAX_D_UN_EVENEMENT_S = 7200;
export const LONGUEUR_MAX_D_UNE_SECTION = 64;

export type EvenementDeLaMaquette =
  | { readonly type: 'visite'; readonly dureeS: number }
  | { readonly type: 'fin_video'; readonly dureeS: number }
  | {
      readonly type: 'section_vue';
      readonly section: string;
      readonly dureeS: number;
    }
  | {
      readonly type: 'clic_cta';
      readonly canal: Canal;
      readonly dureeS: number;
    };

export type Geste =
  | { readonly type: 'passage'; readonly source: Source }
  | EvenementDeLaMaquette
  | { readonly type: 'formulaire' };

export type TypeDEvenement = Geste['type'];

export interface Evenement {
  readonly prospectId: string;
  readonly type: TypeDEvenement;
  readonly source: Source | null;
  readonly section: string | null;
  readonly canal: Canal | null;
  readonly dureeS: number | null;
  readonly ville: string;
  readonly appareil: string;
  readonly le: Date;
}

export const parInstant = (
  a: { readonly le: Date },
  b: { readonly le: Date },
): number => a.le.getTime() - b.le.getTime();

export interface MessageDuProspect {
  readonly prospectId: string;
  readonly nom: string;
  readonly email: string | null;
  readonly telephone: string | null;
  readonly message: string;
  readonly le: Date;
}

export interface RequeteDuVisiteur {
  readonly methode: string;
  readonly ip: string | null;
  readonly userAgent: string | null;
}
