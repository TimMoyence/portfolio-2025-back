import { Injectable } from '@nestjs/common';
import { ExpediteurSmtp } from '../../../common/infrastructure/mail/expediteur-smtp';
import {
  escapeHtml,
  escapeUrl,
  safeHtml,
} from '../../../common/domain/texte/nettoyage/html-escape.util';
import { destinataireDesNotifications } from '../../../config/adresses-de-courriel';
import { Contacts } from '../domain/Contacts';
import type { IContactNotifier } from '../domain/IContactNotifier';

@Injectable()
export class ContactMailerService
  extends ExpediteurSmtp
  implements IContactNotifier
{
  private readonly to = destinataireDesNotifications();

  constructor() {
    super(ContactMailerService.name, 'Contact mailer');
  }

  async sendContactNotification(
    contact: Contacts,
    recommandePar: string | null,
  ): Promise<void> {
    if (!this.to) return;
    const { firstName, lastName, email, phone, subject, message, role } =
      contact;

    const recommandation =
      recommandePar === null ? null : `Recommandé par ${recommandePar}`;
    const fullName = `${firstName} ${lastName}`;

    await this.envoyer({
      to: this.to,
      subject: `📩 Nouveau message de contact — ${subject}`,
      text: `
NOUVEAU MESSAGE DE CONTACT
-------------------------

Nom        : ${fullName}
Email      : ${email}
Téléphone  : ${phone ?? 'Non renseigné'}
Rôle       : ${role ?? 'Non renseigné'}
Sujet      : ${subject}${recommandation === null ? '' : `\n${recommandation}`}

Message :
${message}
      `.trim(),
      html: safeHtml`
        <div style="font-family: Arial, Helvetica, sans-serif; background:#f7f7f7; padding:24px;">
          <div style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:8px; padding:24px;">
            <h2 style="margin-top:0; color:#333;">📩 Nouveau message de contact</h2>

            <table style="width:100%; border-collapse:collapse; margin-bottom:16px;">
              <tr>
                <td style="padding:6px 0; font-weight:bold; width:120px;">Nom</td>
                <td style="padding:6px 0;">${escapeHtml(fullName)}</td>
              </tr>
              <tr>
                <td style="padding:6px 0; font-weight:bold;">Email</td>
                <td style="padding:6px 0;">
                  <a href="${escapeUrl(`mailto:${email}`)}">${escapeHtml(email)}</a>
                </td>
              </tr>
              <tr>
                <td style="padding:6px 0; font-weight:bold;">Téléphone</td>
                <td style="padding:6px 0;">${escapeHtml(phone ?? 'Non renseigné')}</td>
              </tr>
              <tr>
                <td style="padding:6px 0; font-weight:bold;">Rôle</td>
                <td style="padding:6px 0;">${escapeHtml(role ?? 'Non renseigné')}</td>
              </tr>
              <tr>
                <td style="padding:6px 0; font-weight:bold;">Sujet</td>
                <td style="padding:6px 0;">${escapeHtml(subject)}</td>
              </tr>
            </table>
            ${recommandation === null ? [] : safeHtml`<p style="font-weight:bold;">${escapeHtml(recommandation)}</p>`}

            <div style="margin-top:16px;">
              <p style="font-weight:bold; margin-bottom:8px;">Message :</p>
              <div style="white-space:pre-line; background:#fafafa; border-left:4px solid #4f46e5; padding:12px;">
                ${escapeHtml(message)}
              </div>
            </div>

            <hr style="margin:24px 0; border:none; border-top:1px solid #e5e7eb;" />

            <p style="font-size:12px; color:#666; margin:0;">
              Message envoyé depuis le formulaire de contact du site.
            </p>
          </div>
        </div>
      `,
    });
  }
}
