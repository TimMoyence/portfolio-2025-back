import type { SupportedLocale } from '../../../../common/domain/value-objects/LocaleCode';
import { typographierLaProse } from '../../../../common/domain/texte/formats/typographie-de-la-prose';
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

export const avisEnLangue = (
  avis: AvisSurUnCritere,
  langue: SupportedLocale,
): AvisSurUnCritere =>
  avis.etat === 'a_revoir' && langue === 'fr'
    ? {
        ...avis,
        conseil: typographierLaProse(
          avis.conseil,
          [citationsDe(avis.conseil).citations.at(-1)?.trim() ?? ''],
          { decollee: true },
        ),
      }
    : avis;

function avisDUnRendu(
  { id, intitule, exigeUneLimite }: Critere,
  { rempli, citation, conseil }: JugementDUnCritere,
  { reponse, zonesSansPreuve }: ReponseTriee,
): AvisSurUnCritere {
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
}

export function rendreLAvis(
  criteres: readonly Critere[],
  jugements: readonly JugementDUnCritere[],
  triee: ReponseTriee,
): AvisSurUnCritere[] {
  return criteres.map((critere) => {
    const aVerifier: AvisSurUnCritere = {
      id: critere.id,
      intitule: critere.intitule,
      etat: 'a_verifier',
    };
    const rendus = jugements.filter(({ critere: id }) => id === critere.id);
    if (rendus.some(({ rempli }) => rempli !== rendus[0].rempli)) {
      return aVerifier;
    }
    return (
      rendus
        .map((rendu) => avisDUnRendu(critere, rendu, triee))
        .find(({ etat }) => etat !== 'a_verifier') ?? aVerifier
    );
  });
}
