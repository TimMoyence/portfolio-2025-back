import type { MesuresDePage } from './constat';

export const VISITE_DE_PAGE = Symbol('VISITE_DE_PAGE');

export interface IVisiteDePage {
  visiter(adresse: URL): Promise<MesuresDePage>;
}
