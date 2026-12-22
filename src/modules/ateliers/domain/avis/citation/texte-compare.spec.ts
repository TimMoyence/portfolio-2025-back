import {
  estUnSigneDeMot,
  graphemesDe,
  retrouverLePassage,
  seChevauchent,
} from './texte-compare';

describe('texte comparé', () => {
  it('place chaque graphème, emoji composé compris', () => {
    expect(graphemesDe('é👩‍💻')).toEqual([
      { signe: 'é', zone: { debut: 0, fin: 1 } },
      { signe: '👩‍💻', zone: { debut: 1, fin: 6 } },
    ]);
  });

  it.each([
    ['é', true],
    ['7', true],
    ['①', false],
    [`1${String.fromCodePoint(0x20_e3)}`, false],
    [String.fromCodePoint(0x31_64), false],
    ['-', false],
    ['', false],
    [undefined, false],
  ])('dit si %p appartient à un mot', (signe, attendu) => {
    expect(estUnSigneDeMot(signe)).toBe(attendu);
  });

  it.each([
    [{ debut: 0, fin: 3 }, true],
    [{ debut: 0, fin: 2 }, false],
    [{ debut: 5, fin: 8 }, false],
  ])('dit si %p chevauche de 2 à 5', (zone, attendu) => {
    expect(seChevauchent(zone, { debut: 2, fin: 5 })).toBe(attendu);
  });

  it('compte les mots du passage, pas ceux de la citation', () => {
    const reponse = 'Je garde l’article daté.';

    expect(retrouverLePassage(reponse, 'l article daté', [])).toBeUndefined();
    expect(retrouverLePassage(reponse, 'garde l article daté', [])).toBe(
      'garde l’article daté',
    );
    expect(retrouverLePassage(reponse, '— — —', [])).toBeUndefined();
  });

  it('prend l’occurrence libre quand une autre est écartée', () => {
    const reponse = 'Je relis tout. Puis, je relis tout.';

    expect(retrouverLePassage(reponse, 'JE RELIS TOUT', [])).toBe(
      'Je relis tout',
    );
    expect(
      retrouverLePassage(reponse, 'JE RELIS TOUT', [{ debut: 0, fin: 14 }]),
    ).toBe('je relis tout');
    expect(
      retrouverLePassage(reponse, 'JE RELIS TOUT', [{ debut: 0, fin: 35 }]),
    ).toBeUndefined();
  });

  it('montre le passage exact après un signe de plusieurs unités', () => {
    expect(
      retrouverLePassage('👩‍💻 Je lis İzmir ce soir.', 'ce soir', []),
    ).toBeUndefined();
    expect(
      retrouverLePassage('👩‍💻 Je lis İzmir ce soir.', 'izmir', []),
    ).toBeUndefined();
    expect(
      retrouverLePassage('👩‍💻 Je lis İzmir dès ce soir.', 'dès ce soir', []),
    ).toBe('dès ce soir');
  });
});
