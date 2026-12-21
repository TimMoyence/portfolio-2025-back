export interface Zone {
  readonly debut: number;
  readonly fin: number;
}

interface TexteCompare {
  readonly texte: string;
  readonly origines: readonly Zone[];
  readonly source: string;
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
  return { texte: compare, origines, source: texte };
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

const estUnChiffre = (signe: string | undefined): boolean =>
  signe !== undefined && /\p{Nd}/u.test(signe);
const GROUPE_DE_TROIS = /^\p{Nd}{3}(?!\p{Nd})/u;
const SEPARATEUR_DECIMAL = /^[,.]$/u;
const UNITE = /[\p{Sc}%‰°]/u;
const SIGNE_DEVANT = /[\p{Sc}\-−+]/u;
const LETTRE = /\p{L}/u;

const prolongeLeNombreAvant = (texte: string, rang: number): boolean =>
  estUnChiffre(texte[rang - 2]) &&
  (SEPARATEUR_DECIMAL.test(texte[rang - 1]) ||
    (texte[rang - 1] === ' ' && GROUPE_DE_TROIS.test(texte.slice(rang))));

const prolongeLeNombreApres = (texte: string, fin: number): boolean =>
  (SEPARATEUR_DECIMAL.test(texte[fin] ?? '') && estUnChiffre(texte[fin + 1])) ||
  (texte[fin] === ' ' && GROUPE_DE_TROIS.test(texte.slice(fin + 1)));

function occurrencesEntieres(compare: TexteCompare, cherche: string): Zone[] {
  const { texte } = compare;
  const commenceParUnChiffre = estUnChiffre(cherche[0]);
  const finitParUnChiffre = estUnChiffre(cherche.at(-1));
  const occurrences: Zone[] = [];
  let rang = texte.indexOf(cherche);
  while (rang >= 0) {
    const fin = rang + cherche.length;
    if (
      !estUnSigneDeMot(texte[rang - 1]) &&
      !estUnSigneDeMot(texte[fin]) &&
      !(commenceParUnChiffre && prolongeLeNombreAvant(texte, rang)) &&
      !(finitParUnChiffre && prolongeLeNombreApres(texte, fin))
    ) {
      occurrences.push(etendreAuxSignesDuNombre(compare, cherche, rang, fin));
    }
    rang = texte.indexOf(cherche, rang + 1);
  }
  return occurrences;
}

function etendreAuxSignesDuNombre(
  { texte, origines, source }: TexteCompare,
  cherche: string,
  debut: number,
  fin: number,
): Zone {
  const colle = (rang: number) =>
    rang < origines.length &&
    source
      .slice(origines[rang - 1].fin, origines[rang].debut)
      .replace(INVISIBLES, '') === '';
  const signeDevantSeul =
    estUnChiffre(cherche[0]) &&
    SIGNE_DEVANT.test(texte[debut - 1] ?? '') &&
    colle(debut) &&
    !(estUnSigneDeMot(texte[debut - 2]) && colle(debut - 1));
  const avant = signeDevantSeul ? debut - 1 : debut;
  if (!estUnChiffre(cherche.at(-1))) return { debut: avant, fin };
  let apres = fin;
  while (UNITE.test(texte[apres] ?? '')) apres++;
  if (apres > fin) {
    while (LETTRE.test(texte[apres] ?? '') && colle(apres)) apres++;
  }
  return { debut: avant, fin: apres };
}

export const contientLaPhrase = (texte: string, phrase: string): boolean => {
  const cherche = sansSignesAuxBords(comparer(phrase).texte);
  return cherche !== '' && comparer(texte).texte.includes(cherche);
};

export function retrouverLePassage(
  reponse: string,
  citation: string,
  zonesSansPreuve: readonly Zone[],
): string | undefined {
  const cherche = sansSignesAuxBords(comparer(citation).texte);
  if (cherche === '') return undefined;
  const compare = comparer(reponse);
  const { origines } = compare;
  const zoneDuPassage = occurrencesEntieres(compare, cherche)
    .map(({ debut, fin }) => ({
      debut: origines[debut].debut,
      fin: origines[fin - 1].fin,
    }))
    .find((zone) =>
      zonesSansPreuve.every((sansPreuve) => !seChevauchent(zone, sansPreuve)),
    );
  if (zoneDuPassage === undefined) return undefined;
  const passage = reponse.slice(zoneDuPassage.debut, zoneDuPassage.fin);
  return compterLesMots(passage) < MOTS_D_UNE_PREUVE ? undefined : passage;
}
