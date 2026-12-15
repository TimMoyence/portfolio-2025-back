export interface Prospect {
  readonly id: string;
  readonly siren: string;
  readonly nom: string;
  readonly slug: string;
  readonly urlPage: string;
  readonly code: string;
  readonly envoyeA: Date | null;
}

export type FicheDePublication = Pick<
  Prospect,
  'siren' | 'nom' | 'slug' | 'urlPage'
>;
