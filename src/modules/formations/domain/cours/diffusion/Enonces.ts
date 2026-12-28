import type { Cours, Ecran } from '../../contrats/cours';
import { questionsDe } from '../structure/Cours';
import { tirerEnDetail } from '../tirage/Tirage';
import { activitesDeLEcran } from './EcranServi';

export type Enonces = Readonly<Record<string, string>>;

const ENONCE_RETIRE = 'Question retirée du cours';

function intitulesDeLEcran(
  ecran: Ecran,
  rang: number,
): readonly (readonly [string, string])[] {
  const titre = ecran.titre ?? `Écran ${rang + 1}`;
  if (ecran.brique === 'fp-escape') {
    return ecran.proprietes.parcours.enigmes.map(({ id, intitule }) => [
      id,
      `${titre} — ${intitule}`,
    ]);
  }
  const ids = [
    ...questionsDe(ecran).map(({ id }) => id),
    ...activitesDeLEcran(ecran),
    ...(ecran.brique === 'fp-challenge' ? [ecran.proprietes.probleme.id] : []),
  ];
  return ids.map((id) => [id, titre]);
}

export function intitulesDe(cours: Cours): Enonces {
  return Object.fromEntries(cours.ecrans.flatMap(intitulesDeLEcran));
}

export function enoncesDe(cours: Cours, graine: number): Enonces {
  return { ...intitulesDe(cours), ...tirerEnDetail(cours, graine).enonces };
}

export function enonceDe(enonces: Enonces, id: string): string {
  return Object.hasOwn(enonces, id) ? enonces[id] : ENONCE_RETIRE;
}
