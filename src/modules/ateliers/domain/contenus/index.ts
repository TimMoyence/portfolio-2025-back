import type { SupportedLocale } from '../../../../common/domain/value-objects/LocaleCode';
import { typographier } from '../../../formations/domain/cours/formule/Typographie';
import type { Atelier, AtelierParLangue } from '../Atelier';
import { AUDIT_SEO_DIY } from './audit-seo-diy';
import { AUTOMATISER_AVEC_IA } from './automatiser-avec-ia';
import { PROMPT_DECIDEURS } from './prompt-decideurs';
import { PROMPT_DEVELOPPEURS } from './prompt-developpeurs';
import { PROMPT_GRAND_PUBLIC } from './prompt-grand-public';
import { PROUVER_SON_CODE_AVEC_UNE_IA } from './prouver-son-code-avec-une-ia';

const lier = (texte: string): string =>
  typographier(texte, [], { decollee: true });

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
    ] as const
  ).map(([id, atelier]) => [id, servi(atelier)]),
);

export function atelierDe(
  id: string,
  langue: SupportedLocale,
): Atelier | undefined {
  return ATELIERS.get(id)?.[langue];
}
