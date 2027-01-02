import type { Contenu, Decision, Entree, Espace } from './espace';

interface AjoutDate {
  readonly id: string;
  readonly ajouteeLe: string;
}

export type EntreeDuCarnet = AjoutDate &
  (
    | Exclude<Contenu, Decision>
    | (Decision & {
        readonly valideeLe: string | null;
        readonly aValider: boolean;
      })
  );

export interface Carnet {
  readonly client: string;
  readonly miseEnLigneLe: string | null;
  readonly clos: boolean;
  readonly entrees: readonly EntreeDuCarnet[];
}

const aValider = ({ echeance }: Espace, { valideeLe }: Entree): boolean =>
  echeance === null && valideeLe === null;

const entreeDuCarnet = (espace: Espace, entree: Entree): EntreeDuCarnet => {
  const { id, ajouteeLe, valideeLe, contenu } = entree;
  return contenu.type === 'decision'
    ? {
        id,
        ajouteeLe,
        ...contenu,
        valideeLe,
        aValider: aValider(espace, entree),
      }
    : { id, ajouteeLe, ...contenu };
};

const attendUneReponse = (entree: EntreeDuCarnet): boolean =>
  entree.type === 'decision' && entree.aValider;

export function carnetDe(
  espace: Espace,
  plusRecentesDAbord: readonly Entree[],
): Carnet {
  const entrees = plusRecentesDAbord.map((entree) =>
    entreeDuCarnet(espace, entree),
  );
  return {
    client: espace.client,
    miseEnLigneLe: espace.miseEnLigneLe,
    clos: espace.echeance !== null,
    entrees: [
      ...entrees.filter(attendUneReponse),
      ...entrees.filter((entree) => !attendUneReponse(entree)),
    ],
  };
}
