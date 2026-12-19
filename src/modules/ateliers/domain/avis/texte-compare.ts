export interface Zone {
  readonly debut: number;
  readonly fin: number;
}

interface TexteCompare {
  readonly texte: string;
  readonly origines: readonly Zone[];
}

const MOTS_D_UNE_PREUVE = 3;
const GRAPHEMES = new Intl.Segmenter('fr', { granularity: 'grapheme' });

export const INVISIBLES = /[\p{Cf}\p{Variation_Selector}]/gu;
export const GUILLEMET = /["“”„«»]/u;
const BLANC = /[\s"“”„«»'’‘ʼ\u115F\u1160\u2800\u3164\uFFA0]/u;
const SIGNE_DE_MOT = /[\p{L}\p{Nd}\p{Nl}]/u;
const HORS_D_UN_MOT = /[\p{Me}\u115F\u1160\u3164\uFFA0]/u;

export const estUnSigneDeMot = (signe: string | undefined): boolean =>
  signe !== undefined && SIGNE_DE_MOT.test(signe) && !HORS_D_UN_MOT.test(signe);

export const seChevauchent = (a: Zone, b: Zone): boolean =>
  a.debut < b.fin && b.debut < a.fin;

export function graphemesDe(texte: string): { signe: string; zone: Zone }[] {
  return [...GRAPHEMES.segment(texte)].map(({ segment, index }) => ({
    signe: segment,
    zone: { debut: index, fin: index + segment.length },
  }));
}

function signeCompare(signe: string): string {
  const visible = signe.replace(INVISIBLES, '');
  if (BLANC.test(visible)) return ' ';
  return visible.normalize('NFC').toLowerCase();
}

function comparer(texte: string): TexteCompare {
  let compare = '';
  let precedent = '';
  const origines: Zone[] = [];
  for (const { signe, zone } of graphemesDe(texte)) {
    const valeur = signeCompare(signe);
    if (valeur === '') continue;
    if (compare.endsWith(' ') && !estUnSigneDeMot(valeur)) {
      compare = compare.slice(0, -1);
      origines.pop();
    }
    if (valeur === ' ') {
      if (!estUnSigneDeMot(precedent)) continue;
    } else {
      precedent = valeur;
    }
    compare += valeur;
    origines.push(...Array.from({ length: valeur.length }, () => zone));
  }
  return { texte: compare, origines };
}

function sansSignesAuxBords(texte: string): string {
  const signes = [...texte];
  const debut = signes.findIndex(estUnSigneDeMot);
  const fin = signes.findLastIndex(estUnSigneDeMot);
  return debut < 0 ? '' : signes.slice(debut, fin + 1).join('');
}

const compterLesMots = (texte: string): number =>
  texte
    .split(/\s/u)
    .filter((mot) =>
      graphemesDe(mot).some(({ signe }) => estUnSigneDeMot(signe)),
    ).length;

function occurrencesEntieres(texte: string, cherche: string): number[] {
  const rangs: number[] = [];
  let rang = texte.indexOf(cherche);
  while (rang >= 0) {
    if (
      !estUnSigneDeMot(texte[rang - 1]) &&
      !estUnSigneDeMot(texte[rang + cherche.length])
    ) {
      rangs.push(rang);
    }
    rang = texte.indexOf(cherche, rang + 1);
  }
  return rangs;
}

export function retrouverLePassage(
  reponse: string,
  citation: string,
  zonesSansPreuve: readonly Zone[],
): string | undefined {
  const cherche = sansSignesAuxBords(comparer(citation).texte);
  if (cherche === '') return undefined;
  const { texte, origines } = comparer(reponse);
  const zoneDuPassage = occurrencesEntieres(texte, cherche)
    .map((rang) => ({
      debut: origines[rang].debut,
      fin: origines[rang + cherche.length - 1].fin,
    }))
    .find((zone) =>
      zonesSansPreuve.every((sansPreuve) => !seChevauchent(zone, sansPreuve)),
    );
  if (zoneDuPassage === undefined) return undefined;
  const passage = reponse.slice(zoneDuPassage.debut, zoneDuPassage.fin);
  return compterLesMots(passage) < MOTS_D_UNE_PREUVE ? undefined : passage;
}
