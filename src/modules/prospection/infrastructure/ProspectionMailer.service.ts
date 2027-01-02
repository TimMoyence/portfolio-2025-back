import { Injectable } from '@nestjs/common';
import {
  escapeHtml,
  safeHtml,
} from '../../../common/domain/texte/nettoyage/html-escape.util';
import { ExpediteurATim } from '../../../common/infrastructure/mail/expediteur-smtp';
import type {
  INotificateurDeProspection,
  OrigineDeLaVisite,
  SignalementDeMessage,
  SignalementDeVisite,
} from '../domain/ports';

const LIBELLE_DE_L_ORIGINE: Readonly<Record<OrigineDeLaVisite, string>> = {
  qr: 'scan du QR',
  lien: 'lien tapé',
  retour: 'retour sur la page',
};

const ATTRIBUTION = 'IP Geolocation by DB-IP (https://db-ip.com)';

const titre = (essai: boolean, texte: string): string =>
  `${essai ? '[essai] ' : ''}${texte}`;

const lignes = (champs: readonly (readonly [string, string])[]): string =>
  champs.map(([nom, valeur]) => `${nom} : ${valeur}`).join('\n');

@Injectable()
export class ProspectionMailer
  extends ExpediteurATim
  implements INotificateurDeProspection
{
  constructor() {
    super(ProspectionMailer.name, 'Prospection mailer');
  }

  signalerUneVisite({
    prospect,
    origine,
    ville,
    appareil,
    essai,
  }: SignalementDeVisite): Promise<void> {
    const champs = [
      ['Origine', LIBELLE_DE_L_ORIGINE[origine]],
      ['Ville', ville],
      ['Appareil', appareil],
      ['Maquette', prospect.urlPage],
    ] as const;
    return this.prevenirTim({
      subject: titre(
        essai,
        `${prospect.nom} : ${LIBELLE_DE_L_ORIGINE[origine]}`,
      ),
      text: `${lignes(champs)}\n\n${ATTRIBUTION}`,
      html: safeHtml`<p>${escapeHtml(prospect.nom)}</p><ul>${champs.map(
        ([nom, valeur]) =>
          safeHtml`<li>${escapeHtml(nom)} : ${escapeHtml(valeur)}</li>`,
      )}</ul><p>${escapeHtml(ATTRIBUTION)}</p>`,
    });
  }

  signalerUnMessage({
    prospect,
    nom,
    email,
    telephone,
    message,
    essai,
  }: SignalementDeMessage): Promise<void> {
    const champs = [
      ['Nom', nom],
      ['E-mail', email ?? 'non renseigné'],
      ['Téléphone', telephone ?? 'non renseigné'],
    ] as const;
    return this.prevenirTim({
      replyTo: email ?? undefined,
      subject: titre(essai, `${prospect.nom} vous écrit`),
      text: `${lignes(champs)}\n\n${message}`,
      html: safeHtml`<p>${escapeHtml(prospect.nom)}</p><ul>${champs.map(
        ([libelle, valeur]) =>
          safeHtml`<li>${escapeHtml(libelle)} : ${escapeHtml(valeur)}</li>`,
      )}</ul><p>${escapeHtml(message)}</p>`,
    });
  }
}
