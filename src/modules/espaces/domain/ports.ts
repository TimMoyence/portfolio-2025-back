import type { Contenu, Decision, Entree, Espace, FicheDEspace } from './espace';

export const ESPACES_REPOSITORY = Symbol('ESPACES_REPOSITORY');
export const NOTIFICATEUR_DES_ESPACES = Symbol('NOTIFICATEUR_DES_ESPACES');

export interface IEspacesRepository {
  creer(fiche: FicheDEspace, empreinte: string): Promise<Espace>;
  tous(): Promise<Espace[]>;
  parId(id: string): Promise<Espace | null>;
  parEmpreinte(empreinte: string): Promise<Espace | null>;
  parCodeDeRecommandation(code: string): Promise<Espace | null>;
  entreesDe(espaceId: string): Promise<Entree[]>;
  changerLEmpreinte(id: string, empreinte: string): Promise<void>;
  changerLaDateSiOuvert(id: string, jour: string | null): Promise<boolean>;
  ajouterSiOuvert(
    espaceId: string,
    contenu: Contenu,
    jour: string,
  ): Promise<boolean>;
  retirerSiNonValidee(espaceId: string, entreeId: string): Promise<boolean>;
  validerSiOuvert(
    espaceId: string,
    entreeId: string,
    jour: string,
  ): Promise<boolean>;
  cloreSiOuvert(id: string, echeance: string): Promise<void>;
  rouvrir(id: string): Promise<void>;
  effacerLesEchusAvant(jour: string): Promise<number>;
}

export interface ValidationDUneDecision {
  readonly client: string;
  readonly question: Decision['question'];
}

export interface INotificateurDesEspaces {
  signalerUneValidation(validation: ValidationDUneDecision): Promise<void>;
}
