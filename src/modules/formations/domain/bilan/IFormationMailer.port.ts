import type { TypeQuestion } from '../contrats/cours';
import type { BilanDuFormateur } from './bilan-du-formateur';
import type {
  IncidentType,
  ValeurDeContexte,
} from '../participants/IncidentType';

export interface RapportQuestion {
  questionId: string;
  enonce: string;
  concept: string;
  type: TypeQuestion;
  score: number | null;
  valeur: string;
  reponse: string;
  correcte: boolean;
  repris: boolean;
  misconception: string | null;
  libelleConfusion: string | null;
  dureeMs: number;
}

export interface RapportParticipant {
  prenom: string;
  nom: string;
  email: string;
  completion: number;
  reponses: readonly RapportQuestion[];
  reponsesLibres: readonly RapportReponseLibre[];
  incidents: readonly RapportIncident[];
}

export interface RapportIncident {
  type: IncidentType;
  horodatage: string;
  contexte: Readonly<Record<string, ValeurDeContexte>> | null;
}

export interface RapportReponseLibre {
  screenId: string;
  activityId: string;
  enonce: string;
  reponse: string;
}

export interface RapportSession {
  courseSlug: string;
  code: string;
  ouverteLe: Date;
  fermeeLe: Date | null;
  participants: readonly RapportParticipant[];
  conceptsFragiles: readonly ConceptFragile[];
}

export interface SyntheseDeSeance extends RapportSession {
  bilan: BilanDuFormateur;
}

export interface ConceptFragile {
  concept: string;
  libelle: string;
  effectif: number;
}

export function conceptsFragilesLisibles(rapport: RapportSession): string {
  return rapport.conceptsFragiles.map(({ libelle }) => libelle).join(', ');
}

export interface IFormationMailer {
  sendSyntheseFormateur(
    destinataire: string,
    rapport: SyntheseDeSeance,
  ): Promise<boolean>;
}
