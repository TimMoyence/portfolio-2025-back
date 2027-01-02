import { Inject, Injectable } from '@nestjs/common';
import {
  debutDuJourAParis,
  jourAParis,
} from '../../../common/domain/dates/jour-a-paris';
import { joursDeLaPeriode, type Periode } from '../domain/periode';
import {
  AUDIENCE_REPOSITORY,
  type BilanDAudience,
  type CompteurDeVues,
  type IAudienceRepository,
  type ITotauxDuSite,
  TOTAUX_DU_SITE,
} from '../domain/ports';

type Vues = ReadonlyMap<string, number>;

function vuesPar(
  compteurs: readonly CompteurDeVues[],
  cle: 'jour' | 'page' | 'origine',
): Vues {
  const vues = new Map<string, number>();
  for (const compteur of compteurs) {
    vues.set(compteur[cle], (vues.get(compteur[cle]) ?? 0) + compteur.nombre);
  }
  return vues;
}

const duPlusVu = (vues: Vues): readonly (readonly [string, number])[] =>
  [...vues].sort(
    ([nomA, vuesA], [nomB, vuesB]) =>
      vuesB - vuesA || nomA.localeCompare(nomB, 'fr'),
  );

@Injectable()
export class LireLAudienceUseCase {
  constructor(
    @Inject(AUDIENCE_REPOSITORY)
    private readonly audience: IAudienceRepository,
    @Inject(TOTAUX_DU_SITE) private readonly totaux: ITotauxDuSite,
  ) {}

  async executer(periode: Periode, maintenant: Date): Promise<BilanDAudience> {
    const jours = joursDeLaPeriode(jourAParis(maintenant), periode);
    const [compteurs, totaux] = await Promise.all([
      this.audience.compteursDepuis(jours[0]),
      this.totaux.depuis(debutDuJourAParis(jours[0])),
    ]);
    const parJour = vuesPar(compteurs, 'jour');
    return {
      periode,
      vues: compteurs.reduce((somme, { nombre }) => somme + nombre, 0),
      parJour: jours.map((jour) => ({ jour, vues: parJour.get(jour) ?? 0 })),
      parPage: duPlusVu(vuesPar(compteurs, 'page')).map(([page, vues]) => ({
        page,
        vues,
      })),
      parOrigine: duPlusVu(vuesPar(compteurs, 'origine')).map(
        ([origine, vues]) => ({ origine, vues }),
      ),
      ...totaux,
    };
  }
}
