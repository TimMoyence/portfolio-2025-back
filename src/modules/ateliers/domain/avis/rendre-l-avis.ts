import type { Critere } from '../Atelier';
import type { AvisSurUnCritere, JugementDUnCritere } from '../Correction';
import type { ReponseTriee } from './ecarter-les-consignes';
import type { Zone } from './citation/texte-compare';
import { contientLaPhrase, retrouverLePassage } from './citation/texte-compare';
import { citationsDe } from './phrases';

const conseilAncre = (
  conseil: string,
  intitule: string,
  reponse: string,
  zonesSansPreuve: readonly Zone[],
): boolean => {
  const { citations, horsCitations } = citationsDe(conseil);
  return (
    ![intitule, citationsDe(intitule).horsCitations].some((forme) =>
      contientLaPhrase(horsCitations, forme),
    ) &&
    citations.some(
      (passage) =>
        retrouverLePassage(reponse, passage, zonesSansPreuve) !== undefined,
    )
  );
};

const CHIFFRE = /\p{Nd}/u;
const MOIS = new RegExp(
  `(?<!\\p{L})(${[
    'janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre',
    'january|february|april|june|july|august|september|october|november|december',
  ].join('|')})(?!\\p{L})`,
  'iu',
);
const MOIS_A_MAJUSCULE = /(?<!\p{L})(May|March)(?!\p{L})/u;

const porteUneLimite = (passage: string): boolean => {
  const sansAccent = passage.normalize('NFD').replace(/\p{M}/gu, '');
  return (
    CHIFFRE.test(passage) ||
    MOIS.test(sansAccent) ||
    MOIS_A_MAJUSCULE.test(passage)
  );
};

export function rendreLAvis(
  criteres: readonly Critere[],
  jugements: readonly JugementDUnCritere[],
  { reponse, zonesSansPreuve }: ReponseTriee,
): AvisSurUnCritere[] {
  return criteres.map(({ id, intitule, exigeUneLimite }) => {
    const rendus = jugements.filter(({ critere }) => critere === id);
    if (rendus.length !== 1) return { id, intitule, etat: 'a_verifier' };
    const [{ rempli, citation, conseil }] = rendus;
    if (rempli) {
      const passage = retrouverLePassage(reponse, citation, zonesSansPreuve);
      return passage === undefined ||
        (exigeUneLimite === true && !porteUneLimite(passage))
        ? { id, intitule, etat: 'a_verifier' }
        : { id, intitule, etat: 'reussi', citation: passage };
    }
    return conseilAncre(conseil, intitule, reponse, zonesSansPreuve)
      ? { id, intitule, etat: 'a_revoir', conseil: conseil.trim() }
      : { id, intitule, etat: 'a_verifier' };
  });
}
