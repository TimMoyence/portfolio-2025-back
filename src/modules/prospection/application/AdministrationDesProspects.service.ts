import { Inject, Injectable } from '@nestjs/common';
import {
  jourAParis,
  jourEnFrancais,
} from '../../../common/domain/dates/jour-a-paris';
import { ResourceConflictError } from '../../../common/domain/errors/ResourceConflictError';
import { ResourceNotFoundError } from '../../../common/domain/errors/ResourceNotFoundError';
import { aRappelerLe } from '../domain/a-rappeler';
import { tirerUnCode } from '../domain/code-court';
import { type Canal, parInstant } from '../domain/evenements';
import {
  type IProspectionRepository,
  PROSPECTION_REPOSITORY,
} from '../domain/ports';
import type { FicheDePublication, Prospect } from '../domain/Prospect';
import { compterLesVisites, estUnEssai } from '../domain/visites';

export interface LigneDeSuivi {
  readonly prospect: Prospect;
  readonly envoyeLe: string | null;
  readonly premierScan: Date | null;
  readonly nbVisites: number;
  readonly dernierCta: { readonly canal: Canal; readonly le: Date } | null;
  readonly aRappelerLe: string | null;
}

@Injectable()
export class AdministrationDesProspects {
  constructor(
    @Inject(PROSPECTION_REPOSITORY)
    private readonly depot: IProspectionRepository,
  ) {}

  async publier(fiche: FicheDePublication): Promise<string> {
    const porteurDuSlug = await this.depot.parSlug(fiche.slug);
    if (porteurDuSlug !== null && porteurDuSlug.siren !== fiche.siren) {
      throw new ResourceConflictError(
        `Le slug ${fiche.slug} est déjà pris par le SIREN ${porteurDuSlug.siren}`,
      );
    }
    const existant = await this.depot.parSiren(fiche.siren);
    const prospect =
      existant === null
        ? await this.depot.creer(fiche, await this.codeLibre())
        : await this.depot.mettreAJour(fiche);
    return prospect.code;
  }

  async marquerEnvoyee(siren: string): Promise<string> {
    if ((await this.depot.parSiren(siren)) === null) {
      throw new ResourceNotFoundError(
        `Publiez d'abord : pas de code court pour ${siren}`,
      );
    }
    const maintenant = new Date();
    const envoyeA = await this.depot.marquerEnvoye(siren, maintenant);
    if (envoyeA.getTime() !== maintenant.getTime()) {
      throw new ResourceConflictError(
        `Déjà marquée envoyée le ${jourEnFrancais(jourAParis(envoyeA))}`,
      );
    }
    return jourAParis(envoyeA);
  }

  async suivi(): Promise<LigneDeSuivi[]> {
    const maintenant = new Date();
    const prospects = await this.depot.tous();
    return Promise.all(
      prospects.map(async (prospect) => {
        const evenements = await this.depot.evenementsDe(prospect.id);
        const comptes = evenements
          .filter(({ le }) => !estUnEssai(prospect.envoyeA, le))
          .sort(parInstant);
        const dernierCta = comptes.findLast(({ type }) =>
          ['clic_cta', 'formulaire'].includes(type),
        );
        return {
          prospect,
          envoyeLe:
            prospect.envoyeA === null ? null : jourAParis(prospect.envoyeA),
          premierScan:
            comptes.find(({ type }) => type === 'passage')?.le ?? null,
          nbVisites: compterLesVisites(comptes.map(({ le }) => le)),
          dernierCta:
            dernierCta === undefined
              ? null
              : { canal: dernierCta.canal ?? 'formulaire', le: dernierCta.le },
          aRappelerLe: aRappelerLe({
            envoyeA: prospect.envoyeA,
            evenements,
            maintenant,
          }),
        };
      }),
    );
  }

  private async codeLibre(): Promise<string> {
    const code = tirerUnCode();
    return (await this.depot.codeLibre(code)) ? code : this.codeLibre();
  }
}
