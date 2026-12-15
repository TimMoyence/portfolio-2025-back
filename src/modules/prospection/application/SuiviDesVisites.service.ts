import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  enArrierePlan,
  journaliserLEchec,
} from '../../../common/application/en-arriere-plan';
import { appareilDe, estUnApercu } from '../domain/appareil';
import type {
  EvenementDeLaMaquette,
  Geste,
  RequeteDuVisiteur,
  Source,
} from '../domain/evenements';
import {
  type ILocalisateur,
  type INotificateurDeProspection,
  type IProspectionRepository,
  LOCALISATEUR,
  NOTIFICATEUR_DE_PROSPECTION,
  type OrigineDeLaVisite,
  PROSPECTION_REPOSITORY,
} from '../domain/ports';
import type { Prospect } from '../domain/Prospect';
import { estUnEssai, ouvreUneVisite } from '../domain/visites';

export interface MessageSaisi {
  readonly nom: string;
  readonly email: string | null;
  readonly telephone: string | null;
  readonly message: string;
}

const MAIL_EN_ECHEC = 'Mail de prospection non envoyé';

function origineDe(geste: Geste): OrigineDeLaVisite {
  return geste.type === 'passage' ? geste.source : 'retour';
}

@Injectable()
export class SuiviDesVisites {
  private readonly journal = new Logger(SuiviDesVisites.name);

  constructor(
    @Inject(PROSPECTION_REPOSITORY)
    private readonly depot: IProspectionRepository,
    @Inject(NOTIFICATEUR_DE_PROSPECTION)
    private readonly notificateur: INotificateurDeProspection,
    @Inject(LOCALISATEUR)
    private readonly localisateur: ILocalisateur,
  ) {}

  async passer(
    code: string,
    source: Source,
    requete: RequeteDuVisiteur,
  ): Promise<string | null> {
    const prospect = await this.depot.parCode(code);
    if (prospect === null) return null;
    if (!estUnApercu(requete.methode, requete.userAgent)) {
      await this.consigner(prospect, { type: 'passage', source }, requete);
    }
    return `${prospect.urlPage}?c=${prospect.code}`;
  }

  async recevoir(
    code: string,
    evenement: EvenementDeLaMaquette,
    requete: RequeteDuVisiteur,
  ): Promise<boolean> {
    return (await this.consignerPar(code, evenement, requete)) !== null;
  }

  async ecrire(
    code: string,
    saisie: MessageSaisi,
    requete: RequeteDuVisiteur,
  ): Promise<boolean> {
    const trace = await this.consignerPar(
      code,
      { type: 'formulaire' },
      requete,
    );
    if (trace === null) return false;
    const { prospect, le, essai } = trace;
    await this.depot.ajouterMessage({ prospectId: prospect.id, ...saisie, le });
    await journaliserLEchec(
      this.notificateur.signalerUnMessage({ prospect, ...saisie, essai }),
      MAIL_EN_ECHEC,
      this.journal,
    );
    return true;
  }

  private async consignerPar(
    code: string,
    geste: Geste,
    requete: RequeteDuVisiteur,
  ): Promise<{ prospect: Prospect; le: Date; essai: boolean } | null> {
    const prospect = await this.depot.parCode(code);
    if (prospect === null) return null;
    return { prospect, ...(await this.consigner(prospect, geste, requete)) };
  }

  private async consigner(
    prospect: Prospect,
    geste: Geste,
    requete: RequeteDuVisiteur,
  ): Promise<{ le: Date; essai: boolean }> {
    const le = new Date();
    const essai = estUnEssai(prospect.envoyeA, le);
    const precedents = (await this.depot.evenementsDe(prospect.id)).filter(
      ({ le: instant }) => estUnEssai(prospect.envoyeA, instant) === essai,
    );
    const dernier = precedents.reduce<Date | null>(
      (plusRecent, { le: instant }) =>
        plusRecent === null || instant > plusRecent ? instant : plusRecent,
      null,
    );
    const ville = this.localisateur.villeDe(requete.ip);
    const appareil = appareilDe(requete.userAgent);
    await this.depot.ajouterEvenement({
      prospectId: prospect.id,
      type: geste.type,
      source: 'source' in geste ? geste.source : null,
      section: 'section' in geste ? geste.section : null,
      canal: 'canal' in geste ? geste.canal : null,
      dureeS: 'dureeS' in geste ? geste.dureeS : null,
      ville,
      appareil,
      le,
    });
    if (geste.type !== 'formulaire' && ouvreUneVisite(dernier, le)) {
      enArrierePlan(
        this.notificateur.signalerUneVisite({
          prospect,
          origine: origineDe(geste),
          ville,
          appareil,
          essai,
        }),
        MAIL_EN_ECHEC,
        this.journal,
      );
    }
    return { le, essai };
  }
}
