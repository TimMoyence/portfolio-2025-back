import { sortieDuCodeServi } from '../../../../../test/helpers/formations/ateliers/code-servi';

const PARCOURS_DU_CLIENT = `
const total = appliquerLaRemise(80, 0.1);
const rouvert = rouvrirLePanier({ total, remise: 0.1 });
console.log(JSON.stringify([total, rouvert.total]));`;

describe('le code servi aux développeurs montre bien le bug décrit', () => {
  it.each(['fr', 'en'] as const)(
    '80 € à −10 % → 72 €, puis 64,80 € une fois le panier rouvert, en %s',
    (langue) => {
      expect(
        sortieDuCodeServi('prompt-developpeurs', langue, PARCOURS_DU_CLIENT),
      ).toEqual([72, 64.8]);
    },
  );
});
