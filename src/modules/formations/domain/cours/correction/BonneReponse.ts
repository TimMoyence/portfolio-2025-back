import { nombreAffiche } from '../../../../../common/domain/nombres/ecriture-francaise';
import type { Cours, Ecran } from '../../contrats/cours';
import type { ReponseRecue } from './RetourEtudiant';
import { ecranDEnigmes, enigmeVisee } from '../defis/Enigmes';
import { tirerEnDetail } from '../tirage/Tirage';

const DECIMALES_AFFICHEES = 6;

const libelleDe = (
  options: readonly { readonly id: string; readonly libelle: string }[],
  voulue: string,
): string => options.find(({ id }) => id === voulue)?.libelle ?? '';

function corrigeDeLaProduction(ecran: Ecran): readonly string[] | null {
  switch (ecran.brique) {
    case 'fp-sheet': {
      const { corrige } = ecran.production;
      return corrige.type === 'feuille'
        ? corrige.attendus.map(
            ({ reference, formuleReference }) =>
              `${reference} : ${formuleReference}`,
          )
        : null;
    }
    case 'fp-cardsort': {
      const { corrige } = ecran.production;
      const { cartes, categories } = ecran.proprietes.plan;
      return corrige.type === 'classement'
        ? corrige.attendus.map(
            ({ carteId, categorieId, justification }) =>
              `${libelleDe(cartes, carteId)} → ${libelleDe(categories, categorieId)} (${justification})`,
          )
        : null;
    }
    case 'fp-table-build': {
      const { corrige } = ecran.production;
      const { colonnes, libellesLignes } = ecran.proprietes.plan;
      return corrige.type === 'tableau'
        ? corrige.attendus.map(({ rang, cle, valeur }) => {
            const colonne = colonnes.find((candidate) => candidate.cle === cle);
            return `${libellesLignes[rang]}, ${colonne?.intitule ?? ''} : ${nombreAffiche(valeur, DECIMALES_AFFICHEES)}`;
          })
        : null;
    }
    default:
      return null;
  }
}

function solutionDeLEnigme(
  cours: Cours,
  ecran: Ecran,
  questionId: string,
): string | null {
  if (ecran.brique !== 'fp-escape') {
    return null;
  }
  const cible = ecranDEnigmes(cours, ecran.proprietes.parcours.id);
  const visee = cible === null ? null : enigmeVisee(cible, questionId);
  if (visee === null) {
    return null;
  }
  const { solution } = visee.corrige;
  return solution.type === 'texte'
    ? solution.acceptees[0]
    : solution.formePubliee;
}

export function bonneReponseDe(
  cours: Cours,
  ecran: Ecran | undefined,
  { questionId, seed }: Pick<ReponseRecue, 'questionId' | 'seed'>,
): string | null {
  const production =
    ecran === undefined
      ? null
      : (corrigeDeLaProduction(ecran)?.join('\n') ??
        solutionDeLEnigme(cours, ecran, questionId));
  if (production !== null) {
    return production;
  }
  const { corriges } = tirerEnDetail(cours, seed).tirage;
  return Object.hasOwn(corriges, questionId)
    ? corriges[questionId].bonneReponse
    : null;
}
