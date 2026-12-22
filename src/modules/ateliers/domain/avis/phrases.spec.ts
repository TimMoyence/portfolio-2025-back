import { passagesEntreGuillemets, phrasesDe, zonesTrouvees } from './phrases';
import type { Zone } from './citation/texte-compare';

const textesDe = (texte: string, zones: Zone[]): string[] =>
  zones.map(({ debut, fin }) => texte.slice(debut, fin));

describe('phrasesDe', () => {
  it.each([
    ['', []],
    ['Sans point final', ['Sans point final']],
    ['Vite ! Le 3.5 reste… Ici', ['Vite !', ' Le 3.5 reste…', ' Ici']],
    ['Une ligne\nune autre', ['Une ligne\n', 'une autre']],
    [
      'Il dit « Va. Cours. » puis part. Fin',
      ['Il dit « Va. Cours. » puis part.', ' Fin'],
    ],
  ])('coupe %p sans rien perdre', (texte, phrases) => {
    const coupees = textesDe(texte, phrasesDe(texte));

    expect(coupees.filter((phrase) => phrase !== '')).toEqual(phrases);
    expect(coupees.join('')).toBe(texte);
  });
});

describe('passagesEntreGuillemets', () => {
  it.each([
    ['un « a », “b” et "c"', ['« a »', '“b”', '"c"']],
    ['« jamais fermé', []],
    ["dit ‘don’t go’ et 'l'ami' ici", ['‘don’t go’', "'l'ami'"]],
    ["l’article et l’auteur, puis qu'un '", []],
    ['un seul " reste', []],
  ])('lit les citations de %p', (texte, passages) => {
    expect(textesDe(texte, passagesEntreGuillemets(texte))).toEqual(passages);
  });
});

describe('zonesTrouvees', () => {
  it('place chaque occurrence dans le texte', () => {
    expect(zonesTrouvees('aba', /a/gu)).toEqual([
      { debut: 0, fin: 1 },
      { debut: 2, fin: 3 },
    ]);
  });
});
