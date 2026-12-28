import { Injectable } from '@nestjs/common';
import { ExpediteurSmtp } from '../../../common/infrastructure/mail/expediteur-smtp';
import { pieceJointeCsv } from '../../../common/infrastructure/mail/piece-jointe';
import {
  escapeHtml,
  safeHtml,
} from '../../../common/domain/texte/nettoyage/html-escape.util';
import type { EscapedHtml } from '../../../common/domain/texte/nettoyage/html-escape.util';
import { conceptsFragilesLisibles } from '../domain/bilan/IFormationMailer.port';
import type {
  IFormationMailer,
  SyntheseDeSeance,
} from '../domain/bilan/IFormationMailer.port';
import { rapportEnCsv } from '../domain/bilan/RapportCsv';
import { pourcentageAffiche } from '../../../common/domain/nombres/ecriture-francaise';

function questionsBloquantes({ bilan }: SyntheseDeSeance): readonly string[] {
  return bilan.lignes.flatMap(({ enonce, reussite, erreurs }) =>
    erreurs === null ? [] : [`${enonce} : ${reussite}, ${erreurs}`],
  );
}

@Injectable()
export class FormationMailerService
  extends ExpediteurSmtp
  implements IFormationMailer
{
  constructor() {
    super(FormationMailerService.name, 'Formation mailer');
  }

  async sendSyntheseFormateur(
    destinataire: string,
    rapport: SyntheseDeSeance,
  ): Promise<boolean> {
    if (!this.courrierConfigure || destinataire === '') {
      return false;
    }
    const csv = rapportEnCsv(rapport);
    await this.envoyer({
      to: destinataire,
      subject: `Cours ${rapport.courseSlug} — session ${rapport.code}`,
      text: this.syntheseTexte(rapport),
      html: this.syntheseHtml(rapport),
      attachments: [pieceJointeCsv(csv.nom, csv.contenu)],
    });
    return true;
  }

  private syntheseTexte(rapport: SyntheseDeSeance): string {
    const lignes = [
      `Synthèse de la session ${rapport.code} (${rapport.courseSlug})`,
      `${rapport.participants.length} étudiant(s) ont participé.`,
      '',
    ];
    if (rapport.conceptsFragiles.length > 0) {
      lignes.push(`Concepts fragiles : ${conceptsFragilesLisibles(rapport)}.`);
      lignes.push('');
    }
    const bloquantes = questionsBloquantes(rapport);
    if (bloquantes.length > 0) {
      lignes.push(
        'Ce qui a bloqué, du plus au moins manqué :',
        ...bloquantes.map((ligne) => `- ${ligne}`),
        '',
      );
    }
    for (const participant of rapport.participants) {
      lignes.push(
        `${participant.prenom} ${participant.nom} : complétion ` +
          `${pourcentageAffiche(participant.completion)}.`,
      );
    }
    lignes.push('');
    lignes.push('Le détail complet est joint en fichier CSV.');
    return lignes.join('\n');
  }

  private syntheseHtml(rapport: SyntheseDeSeance): EscapedHtml {
    const fragilesTexte =
      rapport.conceptsFragiles.length > 0
        ? escapeHtml(conceptsFragilesLisibles(rapport))
        : escapeHtml('aucun');
    const questions = questionsBloquantes(rapport).map(
      (ligne) => safeHtml`<li>${escapeHtml(ligne)}</li>`,
    );
    const bloquantes =
      questions.length === 0
        ? []
        : [
            safeHtml`<p>Ce qui a bloqué, du plus au moins manqué :</p>
        <ul>${questions}</ul>`,
          ];
    const lignesParticipants = rapport.participants.map(
      (participant) => safeHtml`<tr>
          <td style="padding:4px 8px;">${escapeHtml(participant.prenom)} ${escapeHtml(participant.nom)}</td>
          <td style="padding:4px 8px;">${escapeHtml(pourcentageAffiche(participant.completion))}</td>
        </tr>`,
    );
    return safeHtml`
      <div style="font-family:Arial,Helvetica,sans-serif; padding:24px;">
        <h2>Session ${escapeHtml(rapport.code)} — ${escapeHtml(rapport.courseSlug)}</h2>
        <p>${rapport.participants.length} étudiant(s) ont participé.</p>
        <p>Concepts fragiles : ${fragilesTexte}</p>
        ${bloquantes}
        <table style="border-collapse:collapse;">
          ${lignesParticipants}
        </table>
        <p>Le détail complet est joint en fichier CSV.</p>
      </div>
    `;
  }
}
