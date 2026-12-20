import { execFileSync } from 'node:child_process';
import { PROMPT_DEVELOPPEURS } from './prompt-developpeurs';

const PARCOURS_DU_CLIENT = `
const total = appliquerLaRemise(80, 0.1);
const rouvert = rouvrirLePanier({ total, remise: 0.1 });
console.log(JSON.stringify([total, rouvert.total]));`;

const totauxAffiches = (langue: 'fr' | 'en'): unknown => {
  const code = PROMPT_DEVELOPPEURS[langue].matiere.find(
    (piece) => piece.code,
  )?.texte;
  return JSON.parse(
    execFileSync(process.execPath, ['--input-type=module', '-'], {
      input: `${code ?? ''}${PARCOURS_DU_CLIENT}`,
      encoding: 'utf8',
    }),
  );
};

describe('le code servi aux développeurs montre bien le bug décrit', () => {
  it.each(['fr', 'en'] as const)(
    '80 € à −10 % → 72 €, puis 64,80 € une fois le panier rouvert, en %s',
    (langue) => {
      expect(totauxAffiches(langue)).toEqual([72, 64.8]);
    },
  );
});
