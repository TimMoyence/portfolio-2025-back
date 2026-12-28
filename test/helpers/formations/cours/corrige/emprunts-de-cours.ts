export const annuite = (capital: number, taux: number, duree: number): number =>
  (capital * taux) / (1 - (1 + taux) ** -duree);

export const coutDuCredit = (
  capital: number,
  versement: number,
  nombre: number,
): number => nombre * versement - capital;

interface LigneDAmortissement {
  readonly capital: number;
  readonly interets: number;
  readonly amortissement: number;
}

export function tableauDAmortissement(
  capital: number,
  taux: number,
  versement: number,
  duree: number,
  auPas: (valeur: number) => number,
): LigneDAmortissement[] {
  const lignes: LigneDAmortissement[] = [];
  let restant = capital;
  for (let annee = 1; annee <= duree; annee += 1) {
    const interets = auPas(restant * taux);
    const amortissement = auPas(versement - interets);
    lignes.push({ capital: restant, interets, amortissement });
    restant = auPas(restant - amortissement);
  }
  return lignes;
}
