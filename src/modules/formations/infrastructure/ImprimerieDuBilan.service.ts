import { Injectable } from '@nestjs/common';
import {
  escapeHtml,
  safeHtml,
  type EscapedHtml,
} from '../../../common/domain/texte/nettoyage/html-escape.util';
import { ImprimeriePdf } from '../../../common/infrastructure/pdf/ImprimeriePdf';
import type {
  BilanEtudiant,
  QuestionDuBilan,
} from '../application/bilan/bilan-etudiant';
import type { IImprimerieDuBilan } from '../application/bilan/IImprimerieDuBilan.port';

function ligne(intitule: string, texte: string | null): readonly EscapedHtml[] {
  return texte === null
    ? []
    : [
        safeHtml`<p><strong>${escapeHtml(intitule)} :</strong> ${escapeHtml(texte)}</p>`,
      ];
}

function questionHtml(question: QuestionDuBilan): EscapedHtml {
  const mention = question.mention === null ? '' : ` — ${question.mention}`;
  return safeHtml`<li>
      <p class="enonce">${escapeHtml(question.enonce)}<em>${escapeHtml(mention)}</em></p>
      ${ligne('Calcul', question.calcul)}
      ${ligne('Bonne réponse', question.bonneReponse)}
      ${ligne('Leçon à relire', question.lecon)}
    </li>`;
}

function rubriqueHtml(
  titre: string,
  questions: readonly QuestionDuBilan[],
): readonly EscapedHtml[] {
  return questions.length === 0
    ? []
    : [
        safeHtml`<section>
          <h2>${escapeHtml(titre)} (${questions.length})</h2>
          <ul>${questions.map(questionHtml)}</ul>
        </section>`,
      ];
}

@Injectable()
export class ImprimerieDuBilanService
  extends ImprimeriePdf
  implements IImprimerieDuBilan
{
  imprimerLeBilan(bilan: BilanEtudiant): Promise<Buffer> {
    return this.imprimer(safeHtml`<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <title>${escapeHtml(bilan.cours)}</title>
    <style>
      body { font: 11pt/1.5 Helvetica, Arial, sans-serif; color: #14213d; }
      p { white-space: pre-line; }
      h1 { font-size: 20pt; line-height: 1.2; margin: 0 0 4pt; }
      h2 { font-size: 13pt; margin: 18pt 0 6pt; border-bottom: 1px solid #c9d1e0; }
      ul { list-style: none; margin: 0; padding: 0; }
      li { break-inside: avoid; margin: 0 0 10pt; }
      p { margin: 0 0 2pt; white-space: pre-line; }
      .enonce { font-weight: bold; }
      .enonce em { font-weight: normal; }
    </style>
  </head>
  <body>
    <h1>${escapeHtml(bilan.cours)}</h1>
    <p>Votre bilan de séance</p>
    ${rubriqueHtml('À revoir', bilan.aRevoir)}
    ${rubriqueHtml('Correction à venir', bilan.aVenir)}
    ${rubriqueHtml('Acquis', bilan.acquis)}
    ${rubriqueHtml('Sans réponse', bilan.sansReponse)}
  </body>
</html>`);
  }
}
