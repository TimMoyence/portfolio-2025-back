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

const estUnChiffre = (signe: string | undefined): boolean =>
  signe !== undefined && /\p{Nd}/u.test(signe);
const LETTRE = /\p{L}/u;
const seTouchent = (avant: string | undefined, apres: string): boolean =>
  avant !== undefined &&
  ((estUnChiffre(avant) && LETTRE.test(apres)) ||
    (LETTRE.test(avant) && estUnChiffre(apres)));

function comparer(texte: string): TexteCompare {
  let compare = '';
  let precedent = '';
  const origines: Zone[] = [];
  for (const { signe, zone } of graphemesDe(texte)) {
    const valeur = signeCompare(signe);
    if (valeur === '') continue;
    if (seTouchent(compare.at(-1), valeur[0])) {
      compare += ' ';
      origines.push(zone);
    }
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

const GROUPE_DE_TROIS = /^\p{Nd}{3}(?!\p{Nd})/u;
const SEPARATEUR_DECIMAL = /^[,.]$/u;
const MONNAIE = /\p{Sc}/u;
const UNITE = /[\p{Sc}%‰°]/u;
const SIGNE_DEVANT = /[\p{Sc}\-−+]/u;
const NOMBRE_ET_MULTIPLICATEUR = /\p{Nd} ?\p{L}{1,3}$/u;

const colle = ({ origines, source }: TexteCompare, rang: number): boolean =>
  rang < origines.length &&
  source
    .slice(origines[rang - 1].fin, origines[rang].debut)
    .replace(INVISIBLES, '') === '';

const separeUnNombre = (compare: TexteCompare, rang: number): boolean =>
  SEPARATEUR_DECIMAL.test(compare.texte[rang] ?? '') ||
  (MONNAIE.test(compare.texte[rang] ?? '') &&
    colle(compare, rang) &&
    colle(compare, rang + 1));

const prolongeLeNombreAvant = (
  compare: TexteCompare,
  rang: number,
): boolean => {
  const { texte } = compare;
  return (
    estUnChiffre(texte[rang - 2]) &&
    (separeUnNombre(compare, rang - 1) ||
      (texte[rang - 1] === ' ' && GROUPE_DE_TROIS.test(texte.slice(rang))))
  );
};

const prolongeLeNombreApres = (compare: TexteCompare, fin: number): boolean => {
  const { texte } = compare;
  return (
    (separeUnNombre(compare, fin) && estUnChiffre(texte[fin + 1])) ||
    (texte[fin] === ' ' && GROUPE_DE_TROIS.test(texte.slice(fin + 1)))
  );
};

function occurrencesEntieres(compare: TexteCompare, cherche: string): Zone[] {
  const { texte, origines } = compare;
  const coupeUnJeton = (rang: number): boolean =>
    estUnSigneDeMot(texte[rang]) ||
    (texte[rang] === ' ' && origines[rang] === origines[rang + 1]);
  const commenceParUnChiffre = estUnChiffre(cherche[0]);
  const finitParUnChiffre = estUnChiffre(cherche.at(-1));
  const occurrences: Zone[] = [];
  let rang = texte.indexOf(cherche);
  while (rang >= 0) {
    const fin = rang + cherche.length;
    if (
      !coupeUnJeton(rang - 1) &&
      !coupeUnJeton(fin) &&
      !(commenceParUnChiffre && prolongeLeNombreAvant(compare, rang)) &&
      !(finitParUnChiffre && prolongeLeNombreApres(compare, fin))
    ) {
      occurrences.push(etendreAuxSignesDuNombre(compare, cherche, rang, fin));
    }
    rang = texte.indexOf(cherche, rang + 1);
  }
  return occurrences;
}

function etendreAuxSignesDuNombre(
  compare: TexteCompare,
  cherche: string,
  debut: number,
  fin: number,
): Zone {
  const { texte } = compare;
  const signeDevantSeul =
    estUnChiffre(cherche[0]) &&
    SIGNE_DEVANT.test(texte[debut - 1] ?? '') &&
    colle(compare, debut) &&
    !(estUnSigneDeMot(texte[debut - 2]) && colle(compare, debut - 1));
  const avant = signeDevantSeul ? debut - 1 : debut;
  if (
    !estUnChiffre(cherche.at(-1)) &&
    !NOMBRE_ET_MULTIPLICATEUR.test(cherche)
  ) {
    return { debut: avant, fin };
  }
  let apres = fin;
  while (
    UNITE.test(texte[apres] ?? '') &&
    !(
      SIGNE_DEVANT.test(texte[apres]) &&
      estUnChiffre(texte[apres + 1]) &&
      colle(compare, apres + 1)
    )
  ) {
    apres++;
  }
  if (apres > fin) {
    while (LETTRE.test(texte[apres] ?? '') && colle(compare, apres)) apres++;
  }
  return { debut: avant, fin: apres };
}

export const contientLaPhrase = (texte: string, phrase: string): boolean => {
  const cherche = sansSignesAuxBords(comparer(phrase).texte);
  return cherche !== '' && comparer(texte).texte.includes(cherche);
};

const POINTS_DE_SUSPENSION = /\[(?:…|\.{3})\]|\((?:…|\.{3})\)|…|\.{3}/u;

function passageApres(
  compare: TexteCompare,
  citation: string,
  zonesSansPreuve: readonly Zone[],
  depuis: number,
): Zone | undefined {
  const cherche = sansSignesAuxBords(comparer(citation).texte);
  if (cherche === '') return undefined;
  const { origines, source } = compare;
  const zone = occurrencesEntieres(compare, cherche)
    .map(({ debut, fin }) => ({
      debut: origines[debut].debut,
      fin: origines[fin - 1].fin,
    }))
    .find(
      (trouvee) =>
        trouvee.debut >= depuis &&
        zonesSansPreuve.every(
          (sansPreuve) => !seChevauchent(trouvee, sansPreuve),
        ),
    );
  return zone !== undefined &&
    compterLesMots(source.slice(zone.debut, zone.fin)) >= MOTS_D_UNE_PREUVE
    ? zone
    : undefined;
}

function passagesEnMorceaux(
  compare: TexteCompare,
  citation: string,
  zonesSansPreuve: readonly Zone[],
): string | undefined {
  const morceaux = citation
    .split(POINTS_DE_SUSPENSION)
    .map((morceau) => morceau.trim());
  const premier = morceaux.findIndex((morceau) => morceau !== '');
  const dernier = morceaux.findLastIndex((morceau) => morceau !== '');
  const passages: string[] = [];
  let depuis = 0;
  for (const morceau of morceaux.slice(premier, dernier + 1)) {
    const zone = passageApres(compare, morceau, zonesSansPreuve, depuis);
    if (zone === undefined) return undefined;
    passages.push(compare.source.slice(zone.debut, zone.fin));
    depuis = zone.fin;
  }
  return passages.length === 0 ? undefined : passages.join(' … ');
}

export function retrouverLePassage(
  reponse: string,
  citation: string,
  zonesSansPreuve: readonly Zone[],
): string | undefined {
  const compare = comparer(reponse);
  const entier = passageApres(compare, citation, zonesSansPreuve, 0);
  return entier === undefined
    ? passagesEnMorceaux(compare, citation, zonesSansPreuve)
    : reponse.slice(entier.debut, entier.fin);
}
