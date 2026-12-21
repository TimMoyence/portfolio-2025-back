import { seChevauchent, type Zone } from './citation/texte-compare';

const ENTRE_GUILLEMETS = /«[^«»]*»|“[^“”]*”|„[^„“”]*[“”]|"[^"]*"/gu;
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

export function phrasesDe(texte: string): Zone[] {
  const guillemets = passagesEntreGuillemets(texte);
  const fins = zonesTrouvees(texte, FIN_DE_PHRASE)
    .filter((fin) => !guillemets.some((zone) => seChevauchent(zone, fin)))
    .map(({ fin }) => fin);
  return [...new Set([...fins, texte.length])].map((fin, rang) => ({
    debut: fins[rang - 1] ?? 0,
    fin,
  }));
}
