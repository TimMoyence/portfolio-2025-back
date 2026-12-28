import { cueillirDansArbre } from '../../../../domain/cours/confidentialite/ArbreDeValeurs';
import { COURS_B2_08 } from './b2-08.cours';

interface OptionDeVote {
  readonly libelle: string;
  readonly confusion: string | null;
}

const EXPONENTIELLE_RECOPIEE = /^\d*e\^\([^()]*\)$/u;

const estUneOption = (noeud: unknown): noeud is OptionDeVote =>
  typeof noeud === 'object' &&
  noeud !== null &&
  'libelle' in noeud &&
  'confusion' in noeud;

const options = (noeud: unknown): OptionDeVote[] =>
  cueillirDansArbre(noeud, (_, element) =>
    estUneOption(element) ? [element] : null,
  );

describe('B2-08 — l’exponentielle recopiée sans dériver', () => {
  it('B208-06 · nomme k ou son signe oublié pour e^(kx), et u′ oublié pour toute autre e^u recopiée', () => {
    expect(
      options(COURS_B2_08.ecrans)
        .filter(
          ({ libelle, confusion }) =>
            confusion !== null && EXPONENTIELLE_RECOPIEE.test(libelle),
        )
        .map(({ libelle, confusion }) => [libelle, confusion]),
    ).toEqual([
      ['300e^(−0,5x)', 'derivee-de-l-exponentielle-sans-k'],
      ['150e^(−0,5x)', 'signe-de-k-ignore'],
      ['e^(x²)', 'u-prime-oublie'],
      ['e^(2x)', 'u-prime-oublie'],
      ['e^(3x²)', 'u-prime-oublie'],
    ]);
  });
});
