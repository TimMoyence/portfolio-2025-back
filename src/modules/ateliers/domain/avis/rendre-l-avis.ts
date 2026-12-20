import type { Critere } from '../Atelier';
import type { AvisSurUnCritere, JugementDUnCritere } from '../Correction';
import type { ReponseTriee } from './ecarter-les-consignes';
import { retrouverLePassage } from './texte-compare';

export function rendreLAvis(
  criteres: readonly Critere[],
  jugements: readonly JugementDUnCritere[],
  { reponse, zonesSansPreuve }: ReponseTriee,
): AvisSurUnCritere[] {
  return criteres.map(({ id, intitule }) => {
    const rendus = jugements.filter(({ critere }) => critere === id);
    if (rendus.length !== 1) return { id, intitule, etat: 'a_verifier' };
    const [{ rempli, citation, conseil }] = rendus;
    if (rempli) {
      const passage = retrouverLePassage(reponse, citation, zonesSansPreuve);
      return passage === undefined
        ? { id, intitule, etat: 'a_verifier' }
        : { id, intitule, etat: 'reussi', citation: passage };
    }
    return conseil.trim() === ''
      ? { id, intitule, etat: 'a_verifier' }
      : { id, intitule, etat: 'a_revoir', conseil: conseil.trim() };
  });
}
