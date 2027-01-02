import { Inject, Injectable } from '@nestjs/common';
import { constater, type Constat } from '../domain/constat/constat';
import {
  VISITE_DE_PAGE,
  type IVisiteDePage,
} from '../domain/constat/IVisiteDePage.port';
import { adresseDuSite, nomLisible } from '../domain/demande/AdresseDuSite';
import { SelfAuditGuard } from '../domain/demande/SelfAuditGuard';
import { AUDIT_SELF_GUARD } from '../domain/token';

@Injectable()
export class ConstaterUnSiteUseCase {
  constructor(
    @Inject(VISITE_DE_PAGE) private readonly visite: IVisiteDePage,
    @Inject(AUDIT_SELF_GUARD) private readonly selfGuard: SelfAuditGuard,
  ) {}

  async executer(saisie: string): Promise<Constat> {
    const adresse = adresseDuSite(saisie);
    this.selfGuard.ensureNotSelf(adresse.href);
    const constats = constater(await this.visite.visiter(adresse));
    return { nom: nomLisible(adresse), constats };
  }
}
