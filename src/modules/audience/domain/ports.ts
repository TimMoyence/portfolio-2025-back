import type { Periode } from './periode';

export const AUDIENCE_REPOSITORY = Symbol('AUDIENCE_REPOSITORY');
export const PAGES_DU_SITE = Symbol('PAGES_DU_SITE');
export const TOTAUX_DU_SITE = Symbol('TOTAUX_DU_SITE');

export interface VueDePage {
  readonly jour: string;
  readonly page: string;
  readonly origine: string;
}

export interface CompteurDeVues extends VueDePage {
  readonly nombre: number;
}

export interface TotauxDuSite {
  readonly diagnostics: number;
  readonly messages: number;
  readonly inscriptions: number;
}

export interface BilanDAudience extends TotauxDuSite {
  readonly periode: Periode;
  readonly vues: number;
  readonly parJour: readonly {
    readonly jour: string;
    readonly vues: number;
  }[];
  readonly parPage: readonly {
    readonly page: string;
    readonly vues: number;
  }[];
  readonly parOrigine: readonly {
    readonly origine: string;
    readonly vues: number;
  }[];
}

export interface IAudienceRepository {
  ajouterUneVue(vue: VueDePage): Promise<void>;
  compteursDepuis(jour: string): Promise<readonly CompteurDeVues[]>;
}

export interface IPagesDuSite {
  contient(page: string, maintenant: Date): Promise<boolean>;
}

export interface ArticlesPublies {
  languesPubliees(slugs: readonly string[]): Promise<readonly unknown[]>;
}

export interface DemandesRecues {
  recuesDepuis(instant: Date): Promise<number>;
}

export interface MessagesRecus {
  recusDepuis(instant: Date): Promise<number>;
}

export interface AbonnesConfirmes {
  confirmesDepuis(instant: Date): Promise<number>;
}

export interface ITotauxDuSite {
  depuis(instant: Date): Promise<TotauxDuSite>;
}
