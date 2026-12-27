import { cueillirDansArbre } from '../../../../src/modules/formations/domain/cours/confidentialite/ArbreDeValeurs';
import type { ContenuDeCours } from '../../../../src/modules/formations/domain/cours/stockage/CoursStocke';
import { votesDuContenu } from './fiche-de-cours';

const EXPOSANTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const NOMBRE = String.raw`(?:\d{1,3}(?: \d{3})+|\d+)(?:,\d+)?[${EXPOSANTS}]*`;
const CALCUL = `${NOMBRE}(?: [+−×÷] ${NOMBRE})*`;
const CALCUL_AVANT = new RegExp(`(?<![\\d,])${CALCUL}$`, 'u');
const CALCUL_APRES = new RegExp(`^${CALCUL}(?!\\d|,\\d|[${EXPOSANTS}ⁿ])`, 'u');
const OPERATEUR = /[+−×÷]/u;

export const lireLeNombre = (nombre: string): number =>
  Number(nombre.replaceAll(' ', '').replace(',', '.'));

const facteur = (ecrit: string): number => {
  const base = ecrit.replace(new RegExp(`[${EXPOSANTS}]+$`, 'u'), '');
  const exposant = [...ecrit.slice(base.length)]
    .map((chiffre) => EXPOSANTS.indexOf(chiffre))
    .join('');
  return lireLeNombre(base) ** (exposant === '' ? 1 : Number(exposant));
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

export const valeurDuCalcul = (calcul: string): number =>
  enchainer(calcul.split(/ (?=[+−] )/u), produit, {
    '+': (a, b) => a + b,
    '−': (a, b) => a - b,
  });

const precisionDe = (nombre: string): number =>
  10 ** -(nombre.split(',')[1]?.length ?? 0) / 2;

function egalitesDe(texte: string): { ecrite: string; juste: boolean }[] {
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

export function attendreDesEgalitesJustes(
  { ecrans }: ContenuDeCours,
  minimum: number,
): void {
  const egalites = cueillirDansArbre({ ecrans }, (_, element) =>
    typeof element === 'string' ? egalitesDe(element) : null,
  );

  expect(egalites.length).toBeGreaterThanOrEqual(minimum);
  expect(
    egalites.filter(({ juste }) => !juste).map(({ ecrite }) => ecrite),
  ).toEqual([]);
}

export function attendreLesJugements(
  contenu: ContenuDeCours,
  jugements: Readonly<Record<string, readonly [string, string]>>,
  jugesAilleurs: readonly string[] = [],
): void {
  const votes = votesDuContenu(contenu);

  expect(new Set(votes.map(({ id }) => id))).toEqual(
    new Set([...Object.keys(jugements), ...jugesAilleurs]),
  );
  for (const [id, [enonce, juste]] of Object.entries(jugements)) {
    const vote = votes.find((candidat) => candidat.id === id);

    expect(vote?.enonce).toContain(enonce);
    expect(
      vote?.options
        .filter(({ confusion }) => confusion === null)
        .map(({ libelle }) => libelle),
    ).toEqual([juste]);
  }
}
