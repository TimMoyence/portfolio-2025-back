import { CONTENUS } from '../../../../src/modules/formations/infrastructure/contenus';

export { CONTENUS };

export const [
  COURS_B2_01,
  COURS_B2_02,
  COURS_B2_03,
  COURS_B2_04,
  COURS_B2_05,
  COURS_B2_06,
  COURS_B1_01,
  COURS_B1_02,
  COURS_B1_03,
  COURS_B2_07,
  COURS_B1_04,
  COURS_B1_05,
  COURS_B2_08,
  COURS_B2_09,
  COURS_B1_06,
  COURS_B1_07,
  COURS_B1_08,
  COURS_B1_09,
  COURS_B1_10,
  COURS_B1_11,
  COURS_B1_12,
] = CONTENUS;

export const PLAN_VISA_B2_03 = 'b2-03-a4-feuille-controle';
export const ECRAN_VISA_B2_03 = 'B2-03-A4-02-TABLEUR-CONTROLE';
export const FORMULE_VISA_B2_03 = '=SI(OU(D3>=5000;C3<>"France");"Visa";"Non")';
export const TABLE_VERITE_B2_03 = 'b2-03-a1-table-verite';
export const PLANS_HORS_FEUILLE_DU_B2_03: readonly [string, string][] = [
  ['une feuille d un autre cours', 'b2-01-a4-feuille-canaux'],
  ['le tableau du cours de la séance', TABLE_VERITE_B2_03],
];
export const PLAN_TOILE_B2_01 = 'b2-01-a4-indice-toile';
export const ECRAN_TOILE_B2_01 = 'B2-01-A4-05-INDICE-TOILE';
export const TRI_ANATOMIE_B2_01 = 'b2-01-a1-anatomie';
export const MACHINE_B2_01 = 'B2-01-A3-02-MACHINE-COEFFICIENTS';
