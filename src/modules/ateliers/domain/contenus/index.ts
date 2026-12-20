import type { SupportedLocale } from '../../../../common/domain/value-objects/LocaleCode';
import type { Atelier, AtelierParLangue } from '../Atelier';
import { AUDIT_SEO_DIY } from './audit-seo-diy';
import { AUTOMATISER_AVEC_IA } from './automatiser-avec-ia';
import { PROUVER_SON_CODE_AVEC_UNE_IA } from './prouver-son-code-avec-une-ia';

export const ATELIERS: ReadonlyMap<string, AtelierParLangue> = new Map([
  ['automatiser-avec-ia', AUTOMATISER_AVEC_IA],
  ['audit-seo-diy', AUDIT_SEO_DIY],
  ['prouver-son-code-avec-une-ia', PROUVER_SON_CODE_AVEC_UNE_IA],
]);

export function atelierDe(
  id: string,
  langue: SupportedLocale,
): Atelier | undefined {
  return ATELIERS.get(id)?.[langue];
}
