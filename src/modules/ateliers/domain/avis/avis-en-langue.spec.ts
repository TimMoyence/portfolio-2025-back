import type { AvisSurUnCritere } from '../Correction';
import { avisEnLangue } from './rendre-l-avis';

const INSECABLE = String.fromCodePoint(0xa0);
const BASE = { id: 'criteres', intitule: 'Vous écrivez vos critères' };

describe('avisEnLangue', () => {
  it.each<AvisSurUnCritere>([
    { ...BASE, etat: 'reussi', citation: 'selon le prix : la livraison' },
    { ...BASE, etat: 'a_verifier' },
  ])('laisse tel quel un avis $etat, même en français', (avis) => {
    expect(avisEnLangue(avis, 'fr')).toEqual(avis);
  });

  it('laisse tel quel le conseil d’une page en anglais', () => {
    const avis: AvisSurUnCritere = {
      ...BASE,
      etat: 'a_revoir',
      conseil: 'You write “by price”: a date is missing?',
    };
    expect(avisEnLangue(avis, 'en')).toEqual(avis);
  });

  it.each([
    [
      'Précisez la limite : un montant ou une date ?',
      `Précisez la limite${INSECABLE}: un montant ou une date${INSECABLE}?`,
    ],
    [
      'Vous écrivez « le prix » : il manque la limite.',
      `Vous écrivez «${INSECABLE}le prix${INSECABLE}»${INSECABLE}: il manque la limite.`,
    ],
    [
      `Vous écrivez «${INSECABLE}le prix${INSECABLE}»${INSECABLE}: il manque la limite.`,
      `Vous écrivez «${INSECABLE}le prix${INSECABLE}»${INSECABLE}: il manque la limite.`,
    ],
  ])('sert « %s » en « %s » en français', (conseil, servi) => {
    expect(avisEnLangue({ ...BASE, etat: 'a_revoir', conseil }, 'fr')).toEqual({
      ...BASE,
      etat: 'a_revoir',
      conseil: servi,
    });
  });
});
