import { ATELIERS } from '../../../src/modules/ateliers/domain/contenus';
import type { JugementDUnCritere } from '../../../src/modules/ateliers/domain/Correction';

export const ATELIER = 'automatiser-avec-ia';
export const CRITERES_DE_L_ATELIER = ['source', 'rejet', 'doute', 'controle'];

export const REPONSE =
  'Une source sans lien est écartée, et je relis en cas de doute.';
export const PASSAGE = 'Une source sans lien est écartée';
export const DEVIS = 'Compare les trois devis selon le prix et la livraison.';

export const IDS_DES_ATELIERS = [...ATELIERS.keys()];

export const ATELIERS_DU_PROMPT: readonly string[] = [
  'prompt-grand-public',
  'prompt-decideurs',
  'prompt-developpeurs',
  'prompt-grand-public-refaire',
  'prompt-decideurs-refaire',
  'prompt-developpeurs-refaire',
  'ia-contredit-ia-developpeurs',
  'ia-contredit-ia-decideurs',
  'ia-contredit-ia-developpeurs-refaire',
  'ia-contredit-ia-decideurs-refaire',
];

export function buildJugement(
  surcharge: Partial<JugementDUnCritere> = {},
): JugementDUnCritere {
  return {
    critere: 'source',
    rempli: true,
    citation: PASSAGE,
    conseil: '',
    ...surcharge,
  };
}

export function buildJugements(
  criteres: readonly string[] = CRITERES_DE_L_ATELIER,
  surcharge: Partial<JugementDUnCritere> = {},
): JugementDUnCritere[] {
  return criteres.map((critere) => buildJugement({ ...surcharge, critere }));
}
