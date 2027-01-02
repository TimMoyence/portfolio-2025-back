import { Inject, Injectable } from '@nestjs/common';
import { constater, type PointMesure } from '../domain/constat/constat';
import {
  VISITE_DE_PAGE,
  type IVisiteDePage,
} from '../domain/constat/IVisiteDePage.port';
import { adresseDuSite } from '../domain/demande/AdresseDuSite';
import { SelfAuditGuard } from '../domain/demande/SelfAuditGuard';
import { AUDIT_SELF_GUARD } from '../domain/token';

@Injectable()
export class ConstaterUnSiteUseCase {
  constructor(
    @Inject(VISITE_DE_PAGE) private readonly visite: IVisiteDePage,
    @Inject(AUDIT_SELF_GUARD) private readonly selfGuard: SelfAuditGuard,
  ) {}

  async executer(saisie: string): Promise<readonly PointMesure[]> {
    const adresse = adresseDuSite(saisie);
    this.selfGuard.ensureNotSelf(adresse.href);
    return constater(await this.visite.visiter(adresse));
  }
}
