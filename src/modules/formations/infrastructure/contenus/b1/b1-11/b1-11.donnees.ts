import type { ConceptId } from '../../../../domain/cours/banque/concepts';
import type { ConfusionId } from '../../../../domain/cours/banque/confusions';
import * as moteur from '../../briques';

export const CONCEPTS_DU_COURS = [
  'fonction-derivee',
  'variations-d-une-fonction',
  'fonction-exponentielle',
  'logarithme-neperien',
  'resolution-par-logarithme',
  'ajustement-exponentiel',
  'correlation',
] as const satisfies readonly ConceptId[];

export const EXPOSANT = 'exposant-non-descendu' satisfies ConfusionId;
export const CONSTANTE = 'constante-non-annulee' satisfies ConfusionId;
export const VALEUR_ET_PENTE =
  'valeur-et-pente-confondues' satisfies ConfusionId;
export const SIGNE_DE_F = 'signe-de-f-pour-variations' satisfies ConfusionId;
export const ABSCISSE = 'abscisse-pour-extremum' satisfies ConfusionId;
export const AJOUTER_OU_MULTIPLIER =
  'nature-de-suite-confondue' satisfies ConfusionId;
export const COEFFICIENT_POUR_TAUX =
  'coefficient-confondu-avec-taux' satisfies ConfusionId;
export const PRODUIT = 'exponentielle-lue-comme-produit' satisfies ConfusionId;
export const SIGNE_DE_K = 'signe-de-k-ignore' satisfies ConfusionId;
export const K_POUR_TAUX = 'k-confondu-avec-taux' satisfies ConfusionId;
export const DERIVEE_SANS_K =
  'derivee-de-l-exponentielle-sans-k' satisfies ConfusionId;
export const DIVISION = 'seuil-par-division' satisfies ConfusionId;
export const TOUCHE_LOG = 'log-decimal-au-lieu-de-ln' satisfies ConfusionId;
export const SEUIL = 'seuil-mal-arrondi' satisfies ConfusionId;
export const RESTER_EN_Z = 'ordonnee-non-exponentiee' satisfies ConfusionId;
export const PENTE_POUR_CORRELATION =
  'correlation-lue-comme-pente' satisfies ConfusionId;
export const CORRELATION_AU_SIGNE =
  'correlation-jugee-au-signe' satisfies ConfusionId;
export const SERIES_INVERSEES =
  'pente-ordonnee-inversees' satisfies ConfusionId;
export const ANNEE_POUR_RANG = 'rang-pris-pour-annee' satisfies ConfusionId;

export const TESTER_LES_ENTIERS =
  'Testez les deux nombres entiers autour de x : lequel est le premier à atteindre le seuil ?';
export const LA_TOUCHE_LN =
  'ln est une touche de la calculatrice, pas une division par e. Que donne-t-elle ici ?';

export const COLLINE = moteur.figureDeLaColline(
  8,
  18,
  'Courbe de f(x) = −x² + 8x : elle part de 0, monte jusqu’à 16 en x = 4, puis redescend à 0 en x = 8.',
);
