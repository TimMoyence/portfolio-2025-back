import { ESPACE_INSECABLE } from '../../../../src/common/domain/texte/nettoyage/sans-espaces-typographiques';
import type { Critere } from '../../../../src/modules/ateliers/domain/Atelier';
import type { JugementDUnCritere } from '../../../../src/modules/ateliers/domain/Correction';
import { ecarterLesConsignes } from '../../../../src/modules/ateliers/domain/avis/ecarter-les-consignes';
import { rendreLAvis } from '../../../../src/modules/ateliers/domain/avis/rendre-l-avis';
import { atelierDe } from '../../../../src/modules/ateliers/domain/contenus';
import { buildJugement } from '../../../factories/ateliers/jugements.factory';

export const CRITERE_SOURCE: Critere = {
  id: 'source',
  intitule: 'La source',
  attendu: 'Un lien',
};

export const avisDuCritere = (
  reponse: string,
  jugement: Partial<JugementDUnCritere>,
  critere: Critere = CRITERE_SOURCE,
) =>
  rendreLAvis(
    [critere],
    [buildJugement({ critere: critere.id, ...jugement })],
    ecarterLesConsignes(reponse),
  );

export const sourceReussie = (citation: string) => [
  { id: 'source', intitule: 'La source', etat: 'reussi', citation },
];

export const laSourceMontre = (
  reponse: string,
  citation: string,
  montre: string,
): void => {
  expect(avisDuCritere(reponse, { citation })).toEqual(sourceReussie(montre));
};

export const SOURCE_A_VERIFIER = {
  id: 'source',
  intitule: 'La source',
  etat: 'a_verifier',
};

export const reussiSur = (citation: string) =>
  expect.objectContaining({ etat: 'reussi', citation });

export const A_VERIFIER = expect.objectContaining({ etat: 'a_verifier' });

export const CODE_PROUVE = 'prouver-son-code-avec-une-ia';

export const SUR_LE_CODE_PROUVE = { atelier: CODE_PROUVE };

export const CORRIGE_DU_CODE_PROUVE =
  atelierDe(CODE_PROUVE, 'fr')?.corrige ?? '';

export const commeLeCorrige = (texte: string): string =>
  texte.replaceAll(/(\d) h\b/gu, `$1${ESPACE_INSECABLE}h`);
