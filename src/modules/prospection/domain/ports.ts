import type { Evenement, MessageDuProspect } from './evenements';
import type { FicheDePublication, Prospect } from './Prospect';

export const PROSPECTION_REPOSITORY = Symbol('PROSPECTION_REPOSITORY');
export const NOTIFICATEUR_DE_PROSPECTION = Symbol(
  'NOTIFICATEUR_DE_PROSPECTION',
);
export const LOCALISATEUR = Symbol('LOCALISATEUR');

export interface IProspectionRepository {
  parCode(code: string): Promise<Prospect | null>;
  parSiren(siren: string): Promise<Prospect | null>;
  parSlug(slug: string): Promise<Prospect | null>;
  codeLibre(code: string): Promise<boolean>;
  creer(fiche: FicheDePublication, code: string): Promise<Prospect>;
  mettreAJour(fiche: FicheDePublication): Promise<Prospect>;
  marquerEnvoye(siren: string, instant: Date): Promise<Date>;
  tous(): Promise<Prospect[]>;
  ajouterEvenement(evenement: Evenement): Promise<void>;
  evenementsDe(prospectId: string): Promise<Evenement[]>;
  ajouterMessage(message: MessageDuProspect): Promise<void>;
}

export type OrigineDeLaVisite = 'qr' | 'lien' | 'retour';

export interface SignalementDeVisite {
  readonly prospect: Prospect;
  readonly origine: OrigineDeLaVisite;
  readonly ville: string;
  readonly appareil: string;
  readonly essai: boolean;
}

export interface SignalementDeMessage {
  readonly prospect: Prospect;
  readonly nom: string;
  readonly email: string | null;
  readonly telephone: string | null;
  readonly message: string;
  readonly essai: boolean;
}

export interface INotificateurDeProspection {
  signalerUneVisite(signalement: SignalementDeVisite): Promise<void>;
  signalerUnMessage(signalement: SignalementDeMessage): Promise<void>;
}

export interface ILocalisateur {
  villeDe(ip: string | null): string;
}
