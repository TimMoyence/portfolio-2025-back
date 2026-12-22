import { seChevauchent, type Zone } from './citation/texte-compare';

const ENTRE_GUILLEMETS = /«[^«»]*»|“[^“”]*”|„[^„“”]*[“”]|"[^"]*"/gu;
const PAIRE_INTERIEURE =
  /«[^«»“”„"]*»|“[^«»“”„"]*”|„[^«»“”„"]*[“”]|"[^«»“”„"]*"/gu;
const ENTRE_GUILLEMETS_SIMPLES =
  /(?<!\p{L}|\p{N})['‘](?:[^'‘’\n]|['’](?=\p{L}))+['’](?!\p{L})/gu;
const FIN_DE_PHRASE = /[.!?…](?=\s|$)|[\n\r\u2028\u2029]/gu;

export const zonesTrouvees = (texte: string, motif: RegExp): Zone[] =>
  [...texte.matchAll(motif)].map(({ index, 0: trouve }) => ({
    debut: index,
    fin: index + trouve.length,
  }));

export const passagesEntreGuillemets = (texte: string): Zone[] =>
  [ENTRE_GUILLEMETS, ENTRE_GUILLEMETS_SIMPLES].flatMap((guillemets) =>
    zonesTrouvees(texte, guillemets),
  );

export function citationsDe(texte: string): {
  citations: string[];
  horsCitations: string;
} {
  const citations: string[] = [];
  let horsCitations = texte;
  let reste: string;
  do {
    reste = horsCitations;
    horsCitations = reste.replace(PAIRE_INTERIEURE, (trouve) => {
      citations.push(trouve.slice(1, -1));
      return ' ';
    });
  } while (horsCitations !== reste);
  const debut = texte.search(/[«“„"]/u);
  const fin = Math.max(
    ...['»', '”', '“', '"'].map((guillemet) => texte.lastIndexOf(guillemet)),
  );
  if (debut >= 0 && fin > debut) citations.push(texte.slice(debut + 1, fin));
  return { citations, horsCitations };
}

export const horsDesGuillemets = <Z extends Zone>(
  zones: readonly Z[],
  guillemets: readonly Zone[],
  touche: (guillemet: Zone, zone: Zone) => boolean,
): Z[] =>
  zones.filter(
    (zone) => !guillemets.some((guillemet) => touche(guillemet, zone)),
  );

export function phrasesDe(texte: string): Zone[] {
  const fins = horsDesGuillemets(
    zonesTrouvees(texte, FIN_DE_PHRASE),
    passagesEntreGuillemets(texte),
    seChevauchent,
  ).map(({ fin }) => fin);
  return [...new Set([...fins, texte.length])].map((fin, rang) => ({
    debut: fins[rang - 1] ?? 0,
    fin,
  }));
}
