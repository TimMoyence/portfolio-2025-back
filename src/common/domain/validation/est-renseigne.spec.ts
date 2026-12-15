import { estRenseigne } from './est-renseigne';

describe('estRenseigne', () => {
  it.each([
    ['Marie', true],
    [' a ', true],
    ['', false],
    ['   ', false],
    ['\n\t', false],
    [undefined, false],
    [null, false],
    [42, false],
  ])('%j → %s', (valeur, attendu) => {
    expect(estRenseigne(valeur)).toBe(attendu);
  });
});
