import { Injectable } from '@nestjs/common';
import {
  escapeHtml,
  safeHtml,
} from '../../../common/domain/texte/nettoyage/html-escape.util';
import { ExpediteurSmtp } from '../../../common/infrastructure/mail/expediteur-smtp';
import { destinataireDesNotifications } from '../../../config/adresses-de-courriel';
import type {
  INotificateurDesEspaces,
  ValidationDUneDecision,
} from '../domain/ports';

@Injectable()
export class EspacesMailer
  extends ExpediteurSmtp
  implements INotificateurDesEspaces
{
  private readonly to = destinataireDesNotifications();

  constructor() {
    super(EspacesMailer.name, 'Espaces mailer');
  }

  async signalerUneValidation({
    client,
    question,
  }: ValidationDUneDecision): Promise<void> {
    if (!this.to) return;
    await this.envoyer({
      to: this.to,
      subject: `${client} a validé une décision`,
      text: `${client} a validé : ${question}`,
      html: safeHtml`<p>${escapeHtml(client)} a validé :</p><p>${escapeHtml(question)}</p>`,
    });
  }
}
