import { AuditRequestRequestDto } from '../../../src/modules/audit-requests/interfaces/dto/audit-request.request.dto';
import { ContactRequestDto } from '../../../src/modules/contacts/interfaces/dto/contact.request.dto';
import { JoinSessionRequestDto } from '../../../src/modules/formations/interfaces/dto/participants/join-session.request.dto';

export type FormulaireNomme = readonly [string, new () => object];

export const FORMULAIRES_PUBLICS_A_ADRESSE: readonly FormulaireNomme[] = [
  ['le contact', ContactRequestDto],
  ['la seance', JoinSessionRequestDto],
];

export const FORMULAIRES_PUBLICS: readonly FormulaireNomme[] = [
  ['la demande d audit', AuditRequestRequestDto],
  ...FORMULAIRES_PUBLICS_A_ADRESSE,
];
