import { PARAMETRE_DE_RECOMMANDATION } from '../../../common/domain/liens/lien-avec-jeton';
import { pageDuSite } from '../../../config/urls-publiques';
import { type Carnet, carnetDe } from '../domain/carnet';
import type { Espace } from '../domain/espace';
import type { IEspacesRepository } from '../domain/ports';

export interface CarnetServi extends Carnet {
  readonly lienDeRecommandation: string;
}

export async function servirLeCarnet(
  espace: Espace,
  depot: IEspacesRepository,
): Promise<CarnetServi> {
  return {
    ...carnetDe(espace, await depot.entreesDe(espace.id)),
    lienDeRecommandation: `${pageDuSite('fr', 'contact')}?${PARAMETRE_DE_RECOMMANDATION}=${espace.codeDeRecommandation}`,
  };
}
