import { atelierDe } from '../domain/contenus';
import { consignesAuModele } from './consignes-au-modele';

const consignesEn = (langue: 'fr' | 'en'): string => {
  const atelier = atelierDe('prompt-decideurs', langue);
  if (atelier === undefined) throw new Error('atelier absent');
  return consignesAuModele(atelier, langue).join('\n');
};

describe('CON-2 · la consigne demande de citer le lecteur', () => {
  it.each([
    ['fr', ['Vous écrivez «', 'ne répète pas l’intitulé du critère']],
    ['en', ['You write “', 'do not repeat the criterion’s title']],
  ] as const)('en %s, demande la citation du lecteur', (langue, attendus) => {
    const consignes = consignesEn(langue);
    for (const attendu of attendus) {
      expect(consignes).toContain(attendu);
    }
  });

  it('ne garde pas l’ancienne demande sans citation', () => {
    expect(consignesEn('fr')).not.toContain(
      'conseil dit en une phrase ce qu’il manque, en vouvoyant le lecteur, sans donner la réponse attendue.',
    );
  });
});
