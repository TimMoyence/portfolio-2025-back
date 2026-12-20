export const ANNONCES_D_INDEXATION = Symbol('ANNONCES_D_INDEXATION');

export interface AnnoncesDIndexation {
  annoncer(pages: readonly string[]): Promise<void>;
}
