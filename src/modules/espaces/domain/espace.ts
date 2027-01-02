export type Contenu =
  | { readonly type: 'maquette'; readonly lien: string }
  | {
      readonly type: 'decision';
      readonly question: string;
      readonly recommandation: string;
    }
  | { readonly type: 'bilan'; readonly texte: string };

export type Decision = Extract<Contenu, { type: 'decision' }>;

export interface Entree {
  readonly id: string;
  readonly ajouteeLe: string;
  readonly valideeLe: string | null;
  readonly contenu: Contenu;
}

export interface FicheDEspace {
  readonly client: string;
  readonly miseEnLigneLe: string | null;
}

export interface Espace extends FicheDEspace {
  readonly id: string;
  readonly echeance: string | null;
  readonly codeDeRecommandation: string;
}
