import type { ConceptId } from '../../../../domain/cours/banque/concepts';
import type { ConfusionId } from '../../../../domain/cours/banque/confusions';
import * as moteur from '../../briques';

export const CONCEPTS_DU_COURS = [
  'fonction-affine',
  'second-degre',
  'fonctions-economiques',
  'ajustement-affine',
  'tableur',
] as const satisfies readonly ConceptId[];

export const PENTE = 'pente-ordonnee-inversees' satisfies ConfusionId;
export const SENS = 'sens-de-variation' satisfies ConfusionId;
export const SENS_DE_L_INEGALITE =
  'sens-inegalite-ln-negatif' satisfies ConfusionId;
export const ARRONDI_AU_DESSUS =
  'maximum-arrondi-au-dessus' satisfies ConfusionId;
export const SOMMET_DOUBLE = 'sommet-sans-le-deux' satisfies ConfusionId;
export const SIGNE = 'signe-au-sommet' satisfies ConfusionId;
export const COUT_MAL_RETIRE = 'cout-mal-retire' satisfies ConfusionId;
export const ABSCISSE = 'abscisse-pour-extremum' satisfies ConfusionId;
export const SANS_PRIX = 'recette-sans-prix' satisfies ConfusionId;
export const RECETTE_POUR_BENEFICE =
  'ca-confondu-avec-marge' satisfies ConfusionId;
export const NON_FIGEE = 'reference-relative-non-figee' satisfies ConfusionId;

export const COLLINE = moteur.figureDeLaColline(
  12,
  40,
  'La courbe de f(x) = −x² + 12x : elle part de 0, monte jusqu’à 36 en x = 6, puis redescend à 0 en x = 12.',
);
