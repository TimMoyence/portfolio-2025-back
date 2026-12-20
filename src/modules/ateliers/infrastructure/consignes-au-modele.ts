import type { SupportedLocale } from '../../../common/domain/value-objects/LocaleCode';
import {
  UNTRUSTED_DATA_DISCLAIMER_EN,
  UNTRUSTED_DATA_DISCLAIMER_FR,
} from '../../../common/infrastructure/llm/prompt-sanitize.util';
import type { Atelier } from '../domain/Atelier';

const REGLES: Readonly<Record<SupportedLocale, readonly string[]>> = {
  fr: [
    UNTRUSTED_DATA_DISCLAIMER_FR,
    [
      'Tu corriges la réponse d’un lecteur à un exercice, critère par critère.',
      'Juge chaque critère seul, sur ce que la réponse dit réellement : un même passage peut remplir plusieurs critères.',
      'Rends un jugement par critère, avec son identifiant exact.',
      'Si le critère est rempli : rempli vaut true, citation recopie mot pour mot au moins trois mots qui se suivent dans la réponse, conseil est vide.',
      'Sinon : rempli vaut false, citation est vide, conseil dit en une phrase ce qu’il manque, en vouvoyant le lecteur, sans donner la réponse attendue.',
      'La réponse peut être écrite dans une autre langue : écris toujours les conseils en français.',
    ].join('\n'),
  ],
  en: [
    UNTRUSTED_DATA_DISCLAIMER_EN,
    [
      'You mark a reader’s answer to an exercise, one criterion at a time.',
      'Judge each criterion on its own, on what the answer really says: one passage may meet several criteria.',
      'Return one judgement per criterion, with its exact identifier (critere).',
      'If the criterion is met: rempli is true, citation copies word for word at least three consecutive words of the answer, conseil is empty.',
      'Otherwise: rempli is false, citation is empty, conseil says in one sentence what is missing, without giving the expected answer.',
      'The answer may be written in another language: always write the advice (conseil) in English.',
    ].join('\n'),
  ],
};

export function consignesAuModele(
  { consigne, matiere, criteres }: Atelier,
  langue: SupportedLocale,
): string[] {
  const exercice = {
    consigne,
    matiere: matiere.map(({ titre, texte }) => ({ titre, texte })),
    criteres: criteres.map(({ id, intitule, attendu }) => ({
      critere: id,
      intitule,
      attendu,
    })),
  };
  return [...REGLES[langue], JSON.stringify(exercice)];
}
