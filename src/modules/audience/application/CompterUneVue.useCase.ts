import { Inject, Injectable } from '@nestjs/common';
import { jourAParis } from '../../../common/domain/dates/jour-a-paris';
import { estUnRobotDeclare } from '../../../common/domain/liens/robot-declare';
import { urlDuSite } from '../../../config/urls-publiques';
import { origineDe, pageSansLangue } from '../domain/page-vue';
import {
  AUDIENCE_REPOSITORY,
  type IAudienceRepository,
  type IPagesDuSite,
  PAGES_DU_SITE,
} from '../domain/ports';

export interface VueRecue {
  readonly page: string;
  readonly origine: string | undefined;
  readonly userAgent: string | null;
}

@Injectable()
export class CompterUneVueUseCase {
  constructor(
    @Inject(AUDIENCE_REPOSITORY)
    private readonly audience: IAudienceRepository,
    @Inject(PAGES_DU_SITE) private readonly pages: IPagesDuSite,
  ) {}

  async executer(
    { page: adresse, origine, userAgent }: VueRecue,
    maintenant: Date,
  ): Promise<void> {
    if (estUnRobotDeclare(userAgent)) return;
    const page = pageSansLangue(adresse);
    if (!(await this.pages.contient(page, maintenant))) return;
    await this.audience.ajouterUneVue({
      jour: jourAParis(maintenant),
      page,
      origine: origineDe(origine, urlDuSite()),
    });
  }
}
