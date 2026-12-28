import { termes } from '../feuilles';

export interface LigneDAmortissement {
  readonly capital: number;
  readonly interets: number;
  readonly amortissement: number;
}

export const annuiteConstante = (
  capital: number,
  taux: number,
  duree: number,
): number => (capital * taux) / (1 - (1 + taux) ** -duree);

export function tableauDAmortissement(
  capital: number,
  taux: number,
  versement: number,
  duree: number,
  auPas: (valeur: number) => number,
): LigneDAmortissement[] {
  return termes((annee) => annee, 1, duree).reduce<LigneDAmortissement[]>(
    (lignes) => {
      const precedente = lignes.at(-1);
      const restant =
        precedente === undefined
          ? capital
          : auPas(precedente.capital - precedente.amortissement);
      const interets = auPas(restant * taux);
      return [
        ...lignes,
        {
          capital: restant,
          interets,
          amortissement: auPas(versement - interets),
        },
      ];
    },
    [],
  );
}
