import {
  decalerLeJour,
  jourAParis,
} from '../../../common/domain/dates/jour-a-paris';
import { MOIS_DE_CONSERVATION_DE_LA_PROVENANCE } from '../../../common/domain/liens/provenance';
import { parInstant, type TypeDEvenement } from './evenements';

export interface HistoriqueDuProspect {
  readonly envoyeA: Date | null;
  readonly evenements: readonly { type: TypeDEvenement; le: Date }[];
  readonly maintenant: Date;
}

const JOURS_APRES_UN_PASSAGE = 2;
const JOURS_APRES_L_ENVOI = 10;
const CTA: ReadonlySet<TypeDEvenement> = new Set(['clic_cta', 'formulaire']);

export function aRappelerLe({
  envoyeA,
  evenements,
  maintenant,
}: HistoriqueDuProspect): string | null {
  if (envoyeA === null) return null;
  const envoi = jourAParis(envoyeA);
  const limite = decalerLeJour(jourAParis(maintenant), {
    mois: -MOIS_DE_CONSERVATION_DE_LA_PROVENANCE,
  });
  if (envoi < limite) return null;
  const apres = evenements.filter(({ le }) => le >= envoyeA).sort(parInstant);
  if (apres.some(({ type }) => CTA.has(type))) return null;
  const passage = apres.find(({ type }) => type === 'passage');
  return passage
    ? decalerLeJour(jourAParis(passage.le), { jours: JOURS_APRES_UN_PASSAGE })
    : decalerLeJour(envoi, { jours: JOURS_APRES_L_ENVOI });
}
