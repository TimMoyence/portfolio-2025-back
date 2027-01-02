import { carnetDe } from './carnet';
import type { Entree, Espace } from './espace';

const ESPACE: Espace = {
  id: 'espace',
  client: 'Boulangerie',
  miseEnLigneLe: null,
  echeance: null,
  codeDeRecommandation: 'code',
};
const decision = (id: string, valideeLe: string | null): Entree => ({
  id,
  ajouteeLe: '2027-01-21',
  valideeLe,
  contenu: { type: 'decision', question: 'Q', recommandation: 'R' },
});
const bilan: Entree = {
  id: 'bilan',
  ajouteeLe: '2027-01-21',
  valideeLe: null,
  contenu: { type: 'bilan', texte: 'T' },
};

describe('carnetDe', () => {
  const ordre = (echeance: string | null) =>
    carnetDe({ ...ESPACE, echeance }, [
      decision('validée', '2027-01-22'),
      bilan,
      decision('en attente', null),
    ]).entrees.map(({ id }) => id);

  it('monte la décision en attente tant que l’espace est ouvert', () => {
    expect(ordre(null)).toEqual(['en attente', 'validée', 'bilan']);
    expect(ordre('2028-01-02')).toEqual(['validée', 'bilan', 'en attente']);
  });

  it('rend un carnet vide sans entrée', () => {
    expect(carnetDe(ESPACE, [])).toEqual({
      client: 'Boulangerie',
      miseEnLigneLe: null,
      clos: false,
      entrees: [],
    });
  });
});
