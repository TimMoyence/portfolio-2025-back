import type { EtatDeLaSynthese } from '../../contrats/contrat-de-l-api';
import type { Bareme } from '../../contrats/bareme';
import type { PilotageEcran } from '../../contrats/pilotage';
import type { FreeRange, PacingMode } from '../etat/PacingMode';
import type { SessionState } from '../etat/SessionState';

export interface SessionRecord {
  id: string;
  courseSlug: string;
  courseVersion: number;
  teacherId: string;
  code: string;
  etat: SessionState;
  modeRythme: PacingMode;
  ecranCourant: number;
  intervalleLibre: FreeRange | null;
  pilotageEcrans: Readonly<Record<string, PilotageEcran>>;
  revision: number;
  capacite: number;
  dernierEcranServi: boolean;
  syntheseParMail: EtatDeLaSynthese | null;
  bareme: Bareme;
  ouverteLe: Date;
  fermeeLe: Date | null;
  majLe: Date;
}

export interface EtatDeSeanceRecord {
  readonly courseSlug: string;
  readonly courseVersion: number;
  readonly etat: SessionState;
  readonly modeRythme: PacingMode;
  readonly ecranCourant: number;
  readonly intervalleLibre: FreeRange | null;
  readonly pilotageEcrans: Readonly<Record<string, PilotageEcran>>;
  readonly revision: number;
  readonly majLe: Date;
}

export interface CreateSessionInput {
  courseSlug: string;
  courseVersion: number;
  teacherId: string;
  code: string;
  bareme: Bareme;
  capacite?: number;
  aCloreLe?: Date;
}

export interface UpdateSessionInput {
  etat?: SessionState;
  modeRythme?: PacingMode;
  ecranCourant?: number;
  intervalleLibre?: FreeRange | null;
  pilotageEcrans?: Readonly<Record<string, PilotageEcran>>;
  fermeeLe?: Date | null;
  dernierEcranServi?: boolean;
  syntheseParMail?: EtatDeLaSynthese;
  syntheseDueLe?: Date;
}

export interface ISessionsRepository {
  create(input: CreateSessionInput): Promise<SessionRecord>;
  findById(id: string): Promise<SessionRecord | null>;
  lireEtat(id: string): Promise<EtatDeSeanceRecord | null>;
  findActiveByCode(code: string): Promise<SessionRecord | null>;
  isCodeTaken(code: string): Promise<boolean>;
  update(
    id: string,
    input: UpdateSessionInput,
    revisionAttendue?: number,
  ): Promise<SessionRecord>;
}
