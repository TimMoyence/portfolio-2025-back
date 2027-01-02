import { Injectable } from '@nestjs/common';
import {
  escapeHtml,
  safeHtml,
} from '../../../common/domain/texte/nettoyage/html-escape.util';
import { ExpediteurATim } from '../../../common/infrastructure/mail/expediteur-smtp';
import type {
  INotificateurDesEspaces,
  ValidationDUneDecision,
} from '../domain/ports';

@Injectable()
export class EspacesMailer
  extends ExpediteurATim
  implements INotificateurDesEspaces
{
  constructor() {
    super(EspacesMailer.name, 'Espaces mailer');
  }

  async signalerUneValidation({
    client,
    question,
  }: ValidationDUneDecision): Promise<void> {
    await this.prevenirTim({
      subject: `${client} a validé une décision`,
      text: `${client} a validé : ${question}`,
      html: safeHtml`<p>${escapeHtml(client)} a validé :</p><p>${escapeHtml(question)}</p>`,
    });
  }
}
