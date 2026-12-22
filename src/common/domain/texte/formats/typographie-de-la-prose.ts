import {
  ESPACE_FINE_INSECABLE,
  ESPACE_INSECABLE,
  sansEspacesTypographiques,
} from '../nettoyage/sans-espaces-typographiques';

const MILLIERS = new RegExp(
  `(?<!\\d)(\\d{1,3})[ ${ESPACE_INSECABLE}](?=\\d{3}(?!\\d))`,
  'g',
);
const NOMBRE_PUIS_UNITE =
  /(\d) (?=°|(?:%|‰|[kM]?€|kWh|km|kg|h|min)(?!\p{L}))/gu;
const AVANT_PONCTUATION_HAUTE = / (?=[;:?!»])/g;
const COLLES = [
  /(?<=^|\S)(?=»)/gu,
  /(?<=«)(?!\s)/gu,
  /(?<=^|[^\s;:?!«])(?=[;:?!](?:[\s«»“”?!)]|$))/gu,
];
const APRES_GUILLEMET_OUVRANT = /« /g;
const ORDINAL = /(?<![\p{L}\d\-_/.])(?:(1)(er|re)|(\d+)e)(?![\p{L}\d\-_/^(])/gu;
const EXPOSANTS_DU_PREMIER: Readonly<Record<string, string>> = {
  er: 'ᵉʳ',
  re: 'ʳᵉ',
};

function ordinal(
  _trouve: string,
  premier: string | undefined,
  genre: string | undefined,
  rang: string | undefined,
): string {
  return premier !== undefined && genre !== undefined
    ? `${premier}${EXPOSANTS_DU_PREMIER[genre]}`
    : `${rang}ᵉ`;
}

function lier(prose: string, decollee: boolean): string {
  const liee = prose
    .replace(MILLIERS, `$1${ESPACE_FINE_INSECABLE}`)
    .replace(NOMBRE_PUIS_UNITE, `$1${ESPACE_INSECABLE}`)
    .replace(AVANT_PONCTUATION_HAUTE, ESPACE_INSECABLE)
    .replace(APRES_GUILLEMET_OUVRANT, `«${ESPACE_INSECABLE}`)
    .replace(ORDINAL, ordinal);
  return decollee
    ? COLLES.reduce(
        (texte, colle) => texte.replace(colle, ESPACE_INSECABLE),
        liee,
      )
    : liee;
}

export function typographierLaProse(
  prose: string,
  citations: readonly string[] = [],
  { decollee = false }: { readonly decollee?: boolean } = {},
): string {
  const citation = citations.find(
    (candidate) => candidate !== '' && prose.includes(candidate),
  );
  return citation === undefined
    ? lier(prose, decollee)
    : prose
        .split(citation)
        .map((morceau) => typographierLaProse(morceau, citations, { decollee }))
        .join(citation);
}

export function sansTypographie(texte: string): string {
  return sansEspacesTypographiques(texte)
    .replaceAll('ᵉʳ', 'er')
    .replaceAll('ʳᵉ', 're')
    .replaceAll('ᵉ', 'e');
}
