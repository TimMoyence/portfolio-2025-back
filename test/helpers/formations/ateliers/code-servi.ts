import { execFileSync } from 'node:child_process';
import type { SupportedLocale } from '../../../../src/common/domain/value-objects/LocaleCode';
import { atelierDe } from '../../../../src/modules/ateliers/domain/contenus';

export const sortieDuCodeServi = (
  atelier: string,
  langue: SupportedLocale,
  parcours: string,
): unknown => {
  const code = atelierDe(atelier, langue)?.matiere.find(
    (piece) => piece.code,
  )?.texte;
  return JSON.parse(
    execFileSync(process.execPath, ['--input-type=module', '-'], {
      input: `${code ?? ''}\n${parcours}`,
      encoding: 'utf8',
    }),
  );
};
