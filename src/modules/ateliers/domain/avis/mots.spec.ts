import { propositionsDe, zoneDe } from './mots';

const SANS_LARGEUR = String.fromCodePoint(0x20_0b);

const motsDe = (
  texte: string,
  coupures = { auxLignes: true, auxGuillemets: true },
): string[][] =>
  propositionsDe(texte, coupures).map((mots) =>
    mots.map(({ valeur }) => valeur),
  );

describe('zoneDe', () => {
  it('va du premier au dernier mot', () => {
    const [mots] = propositionsDe('  Je relis tout', {
      auxLignes: true,
      auxGuillemets: true,
    });

    expect(zoneDe(mots)).toEqual({ debut: 2, fin: 15 });
    expect(zoneDe(mots.slice(1, 2))).toEqual({ debut: 5, fin: 10 });
  });
});

describe('propositionsDe', () => {
  it.each([
    ['', []],
    [
      'Écarte l’ARTICLE, puis relis-le.',
      [
        ['ecarte', 'l', 'article'],
        ['puis', 'relis', 'le'],
      ],
    ],
    ['un - deux', [['un'], ['deux']]],
    ['20/20', [['20', '20']]],
    [`gri${SANS_LARGEUR}lle`, [['grille']]],
    ['ｇｒｉｌｌｅ', [['grille']]],
    ['g r i l l e entière', [['grille', 'entiere']]],
    ['9 h à 5', [['9ha5']]],
    ['a b c', [['a', 'b', 'c']]],
  ])('lit les mots de %p', (texte, mots) => {
    expect(motsDe(texte)).toEqual(mots);
  });

  it('coupe ou non aux lignes et aux guillemets', () => {
    const texte = 'un\n« deux » trois';

    expect(motsDe(texte)).toEqual([['un'], ['deux'], ['trois']]);
    expect(motsDe(texte, { auxLignes: false, auxGuillemets: false })).toEqual([
      ['un', 'deux', 'trois'],
    ]);
  });
});
