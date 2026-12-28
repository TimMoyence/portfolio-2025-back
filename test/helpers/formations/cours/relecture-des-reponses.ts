import { cueillirDansArbre } from '../../../../src/modules/formations/domain/cours/confidentialite/ArbreDeValeurs';
import type { ContenuDeCours } from '../../../../src/modules/formations/domain/cours/stockage/CoursStocke';
import { votesDuContenu } from './fiche-de-cours';

const EXPOSANTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const NOMBRE = String.raw`(?:\d{1,3}(?: \d{3})+|\d+)(?:,\d+)?[${EXPOSANTS}]*`;
const calculDe = (terme: string): string => `−?${terme}(?: [+−×÷] ${terme})*`;
const avecParentheses = (terme: string): string =>
  String.raw`(?:\(${calculDe(terme)}\)[${EXPOSANTS}]*|${NOMBRE})`;
const CALCUL = calculDe(avecParentheses(avecParentheses(NOMBRE)));
const CALCUL_AVANT = new RegExp(`(?<![\\d,√^′\\p{L}])${CALCUL}$`, 'u');
const CALCUL_APRES = new RegExp(
  `^${CALCUL}(?!\\d|,\\d|[${EXPOSANTS}ⁿ]|\\p{L})`,
  'u',
);
const OPERATEUR = /[+−×÷]/u;

const enNombreEcrit = (valeur: number): string =>
  valeur.toFixed(15).replace('.', ',').replace('-', '−');

export const lireLeNombre = (nombre: string): number =>
  Number(nombre.replaceAll(' ', '').replace(',', '.'));

const exposantDe = (ecrit: string): number =>
  ecrit === ''
    ? 1
    : Number([...ecrit].map((chiffre) => EXPOSANTS.indexOf(chiffre)).join(''));

const facteur = (ecrit: string): number => {
  if (ecrit.startsWith('−')) {
    return -facteur(ecrit.slice(1));
  }
  const base = ecrit.replace(new RegExp(`[${EXPOSANTS}]+$`, 'u'), '');
  return lireLeNombre(base) ** exposantDe(ecrit.slice(base.length));
};

const enchainer = (
  morceaux: readonly string[],
  valeur: (morceau: string) => number,
  operations: Readonly<Record<string, (a: number, b: number) => number>>,
): number =>
  morceaux
    .slice(1)
    .reduce(
      (total, morceau) =>
        operations[morceau[0]](total, valeur(morceau.slice(2))),
      valeur(morceaux[0]),
    );

const produit = (terme: string): number =>
  enchainer(terme.split(/ (?=[×÷] )/u), facteur, {
    '×': (a, b) => a * b,
    '÷': (a, b) => a / b,
  });

const sansParentheses = (calcul: string): number =>
  enchainer(calcul.split(/ (?=[+−] )/u), produit, {
    '+': (a, b) => a + b,
    '−': (a, b) => a - b,
  });

const PARENTHESE = new RegExp(`\\(([^()]+)\\)([${EXPOSANTS}]*)`, 'u');

export const valeurDuCalcul = (calcul: string): number => {
  const groupe = PARENTHESE.exec(calcul);
  if (groupe === null) {
    return sansParentheses(calcul);
  }
  const [ecrit, contenu, exposant] = groupe;
  const valeur = sansParentheses(contenu) ** exposantDe(exposant);
  return valeurDuCalcul(calcul.replace(ecrit, enNombreEcrit(valeur)));
};

const precisionDe = (nombre: string): number =>
  10 ** -(nombre.split(',')[1]?.length ?? 0) / 2;

export function egalitesDe(
  texte: string,
): { ecrite: string; juste: boolean }[] {
  return [...texte.matchAll(/ ([=≈]) /gu)].flatMap(({ index, 1: signe }) => {
    const debut = texte.slice(0, index);
    const suite = texte.slice(index + 3);
    const gauche = CALCUL_AVANT.exec(debut)?.[0];
    const droite = CALCUL_APRES.exec(suite)?.[0];
    if (gauche === undefined || droite === undefined) {
      return [];
    }
    const avant = debut.slice(0, -gauche.length).trimEnd().slice(-1);
    const apres = suite.slice(droite.length).trimStart().slice(0, 1);
    if (
      OPERATEUR.test(avant) ||
      OPERATEUR.test(apres) ||
      !new RegExp(`[+−×÷${EXPOSANTS}]`, 'u').test(gauche + droite)
    ) {
      return [];
    }
    const ecart = Math.abs(valeurDuCalcul(gauche) - valeurDuCalcul(droite));
    return [
      {
        ecrite: `${gauche} ${signe} ${droite}`,
        juste: ecart <= (signe === '=' ? 0 : precisionDe(droite)) + 1e-9,
      },
    ];
  });
}

export function attendreDesEgalitesJustes({ ecrans }: ContenuDeCours): void {
  const egalites = cueillirDansArbre({ ecrans }, (_, element) =>
    typeof element === 'string' ? egalitesDe(element) : null,
  );

  expect(egalites).not.toEqual([]);
  expect(
    egalites.filter(({ juste }) => !juste).map(({ ecrite }) => ecrite),
  ).toEqual([]);
}

export function attendreLesJugements(
  contenu: ContenuDeCours,
  jugements: Readonly<Record<string, string>>,
  jugesAilleurs: readonly string[] = [],
): void {
  const votes = votesDuContenu(contenu);

  expect(new Set(votes.map(({ id }) => id))).toEqual(
    new Set([...Object.keys(jugements), ...jugesAilleurs]),
  );
  for (const [id, juste] of Object.entries(jugements)) {
    const vote = votes.find((candidat) => candidat.id === id);

    expect(
      vote?.options
        .filter(({ confusion }) => confusion === null)
        .map(({ libelle }) => libelle),
    ).toEqual([juste]);
  }
}
