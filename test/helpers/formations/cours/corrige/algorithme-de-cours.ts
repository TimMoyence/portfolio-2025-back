import { cueillirDansArbre } from '../../../../../src/modules/formations/domain/cours/confidentialite/ArbreDeValeurs';
import type { ContenuDeCours } from '../../../../../src/modules/formations/domain/cours/stockage/CoursStocke';
import { lireLeNombre } from '../relecture-des-reponses';

type Variables = Record<string, number>;

const PASSAGES_MAXIMUM = 1000;
const AFFECTATION = /^([A-Z]) ← (.+)$/u;
const BOUCLE = /^Tant que ([A-Z]) ([<>≤≥]) (.+)$/u;
const OPERATION = /^(\S+) ([+−×÷]) (.+)$/u;
const COMPARAISONS: Readonly<
  Record<string, (a: number, b: number) => boolean>
> = {
  '<': (a, b) => a < b,
  '>': (a, b) => a > b,
  '≤': (a, b) => a <= b,
  '≥': (a, b) => a >= b,
};
const OPERATIONS: Readonly<Record<string, (a: number, b: number) => number>> = {
  '+': (a, b) => a + b,
  '−': (a, b) => a - b,
  '×': (a, b) => a * b,
  '÷': (a, b) => a / b,
};

function valeurDe(ecrit: string, variables: Variables): number {
  const operation = OPERATION.exec(ecrit);
  if (operation !== null) {
    const [, gauche, signe, droite] = operation;
    return OPERATIONS[signe](
      valeurDe(gauche, variables),
      valeurDe(droite, variables),
    );
  }
  const valeur = variables[ecrit] ?? lireLeNombre(ecrit);
  if (Number.isNaN(valeur)) {
    throw new TypeError(`« ${ecrit} » n’est ni un nombre ni une variable`);
  }
  return valeur;
}

export function executerAlgorithme(algorithme: string): Variables {
  const lignes = algorithme
    .replaceAll(/^\d\. /gmu, '')
    .split(/\n|\. | ; | : /u)
    .map((ligne) => ligne.trim().replace(/\.$/u, ''));
  const variables: Variables = {};
  const affecter = (ligne: string): void => {
    const affectation = AFFECTATION.exec(ligne);
    if (affectation === null) {
      throw new SyntaxError(`ligne illisible : « ${ligne} »`);
    }
    variables[affectation[1]] = valeurDe(affectation[2], variables);
  };
  const debut = lignes.findIndex((ligne) => BOUCLE.test(ligne));
  const fin = lignes.indexOf('Fin Tant que');
  const boucle = BOUCLE.exec(lignes[debut] ?? '');
  if (boucle === null || fin < debut) {
    throw new SyntaxError('un algorithme de seuil ouvre et ferme sa boucle');
  }
  const [, variable, signe, limite] = boucle;
  const continuer = (): boolean =>
    COMPARAISONS[signe](
      valeurDe(variable, variables),
      valeurDe(limite, variables),
    );

  lignes.slice(0, debut).forEach(affecter);
  let passages = 0;
  while (continuer()) {
    passages += 1;
    if (passages > PASSAGES_MAXIMUM) {
      throw new RangeError('la boucle ne s’arrête jamais');
    }
    lignes.slice(debut + 1, fin).forEach(affecter);
  }
  lignes.slice(fin + 1).forEach(affecter);
  return variables;
}

export const textesAvecAlgorithme = ({ ecrans }: ContenuDeCours): string[] => [
  ...new Set(
    cueillirDansArbre({ ecrans }, (_, element) =>
      typeof element === 'string'
        ? [element].filter(
            (texte) => texte.includes('←') && /Tant que [A-Z…]/u.test(texte),
          )
        : null,
    ),
  ),
];
