import type { SupportedLocale } from '../../../../common/domain/value-objects/LocaleCode';
import { typographierLaProse } from '../../../../common/domain/texte/formats/typographie-de-la-prose';
import type { Atelier, AtelierParLangue } from '../Atelier';
import { AUDIT_SEO_DIY } from './audit-seo-diy';
import { AUTOMATISER_AVEC_IA } from './automatiser-avec-ia';
import { IA_CONTREDIT_IA_DECIDEURS } from './ia-contredit-ia-decideurs';
import { IA_CONTREDIT_IA_DEVELOPPEURS } from './ia-contredit-ia-developpeurs';
import { PROMPT_DECIDEURS } from './prompt-decideurs';
import { PROMPT_DEVELOPPEURS } from './prompt-developpeurs';
import { PROMPT_GRAND_PUBLIC } from './prompt-grand-public';
import { PROUVER_SON_CODE_AVEC_UNE_IA } from './prouver-son-code-avec-une-ia';
import { AUDIT_SEO_DIY_REFAIRE } from './refaire/audit-seo-diy';
import { AUTOMATISER_AVEC_IA_REFAIRE } from './refaire/automatiser-avec-ia';
import { IA_CONTREDIT_IA_DECIDEURS_REFAIRE } from './refaire/ia-contredit-ia-decideurs';
import { IA_CONTREDIT_IA_DEVELOPPEURS_REFAIRE } from './refaire/ia-contredit-ia-developpeurs';
import { PROMPT_DECIDEURS_REFAIRE } from './refaire/prompt-decideurs';
import { PROMPT_DEVELOPPEURS_REFAIRE } from './refaire/prompt-developpeurs';
import { PROMPT_GRAND_PUBLIC_REFAIRE } from './refaire/prompt-grand-public';
import { PROUVER_SON_CODE_AVEC_UNE_IA_REFAIRE } from './refaire/prouver-son-code-avec-une-ia';

const lier = (texte: string): string =>
  typographierLaProse(texte, [], { decollee: true });

const typographie = ({
  consigne,
  demandeDeDepart,
  matiere,
  criteres,
  corrige,
}: Atelier): Atelier => ({
  consigne: lier(consigne),
  ...(demandeDeDepart === undefined
    ? {}
    : { demandeDeDepart: lier(demandeDeDepart) }),
  matiere: matiere.map((piece) => ({
    ...piece,
    titre: lier(piece.titre),
    texte: piece.code ? piece.texte : lier(piece.texte),
  })),
  criteres: criteres.map((critere) => ({
    ...critere,
    intitule: lier(critere.intitule),
    attendu: lier(critere.attendu),
    ...(critere.depart === undefined ? {} : { depart: lier(critere.depart) }),
  })),
  corrige: lier(corrige),
});

const servi = ({ fr, en }: AtelierParLangue): AtelierParLangue => ({
  fr: typographie(fr),
  en,
});

export const ATELIERS: ReadonlyMap<string, AtelierParLangue> = new Map(
  (
    [
      ['automatiser-avec-ia', AUTOMATISER_AVEC_IA],
      ['audit-seo-diy', AUDIT_SEO_DIY],
      ['prouver-son-code-avec-une-ia', PROUVER_SON_CODE_AVEC_UNE_IA],
      ['prompt-grand-public', PROMPT_GRAND_PUBLIC],
      ['prompt-decideurs', PROMPT_DECIDEURS],
      ['prompt-developpeurs', PROMPT_DEVELOPPEURS],
      ['automatiser-avec-ia-refaire', AUTOMATISER_AVEC_IA_REFAIRE],
      ['audit-seo-diy-refaire', AUDIT_SEO_DIY_REFAIRE],
      [
        'prouver-son-code-avec-une-ia-refaire',
        PROUVER_SON_CODE_AVEC_UNE_IA_REFAIRE,
      ],
      ['prompt-grand-public-refaire', PROMPT_GRAND_PUBLIC_REFAIRE],
      ['prompt-decideurs-refaire', PROMPT_DECIDEURS_REFAIRE],
      ['prompt-developpeurs-refaire', PROMPT_DEVELOPPEURS_REFAIRE],
      ['ia-contredit-ia-developpeurs', IA_CONTREDIT_IA_DEVELOPPEURS],
      ['ia-contredit-ia-decideurs', IA_CONTREDIT_IA_DECIDEURS],
      [
        'ia-contredit-ia-developpeurs-refaire',
        IA_CONTREDIT_IA_DEVELOPPEURS_REFAIRE,
      ],
      ['ia-contredit-ia-decideurs-refaire', IA_CONTREDIT_IA_DECIDEURS_REFAIRE],
    ] as const
  ).map(([id, atelier]) => [id, servi(atelier)]),
);

export function atelierDe(
  id: string,
  langue: SupportedLocale,
): Atelier | undefined {
  return ATELIERS.get(id)?.[langue];
}
