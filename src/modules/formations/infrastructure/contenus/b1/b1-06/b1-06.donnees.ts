import type { ConceptId } from '../../../../domain/cours/banque/concepts';
import type { ConfusionId } from '../../../../domain/cours/banque/confusions';

export const CONCEPTS_DU_COURS = [
  'suite-arithmetique',
  'suite-geometrique',
  'somme-de-termes',
] as const satisfies readonly ConceptId[];

export const RANG = 'rang-decale' satisfies ConfusionId;
export const NATURE = 'nature-de-suite-confondue' satisfies ConfusionId;
export const TAUX = 'coefficient-confondu-avec-taux' satisfies ConfusionId;
export const TAUX_ADDITIONNES =
  'taux-successifs-additionnes' satisfies ConfusionId;
export const SENS = 'sens-de-variation' satisfies ConfusionId;
export const NOMBRE_DE_TERMES = 'nombre-de-termes-decale' satisfies ConfusionId;
export const DERNIER_TERME = 'terme-pris-pour-somme' satisfies ConfusionId;
