import { buildJugement } from '../../../../../../test/factories/ateliers/jugements.factory';
import { ecarterLesConsignes } from '../ecarter-les-consignes';
import { rendreLAvis } from '../rendre-l-avis';

const CRITERE = {
  id: 'limite',
  intitule: 'Une limite chiffrée',
  attendu: 'Un montant',
  exigeUneLimite: true,
} as const;

const avisSur = (reponse: string, citation: string) =>
  rendreLAvis(
    [CRITERE],
    [buildJugement({ critere: 'limite', citation })],
    ecarterLesConsignes(reponse),
  );

describe('PRV-4 · un nombre collé à son unité n’est jamais coupé par la citation', () => {
  it.each([
    ['Le site affiche toujours 72k€ au lieu de 80k€.', 'affiche toujours 72'],
    ['Le budget de 2M€ par an couvre tout le chantier.', 'Le budget de 2'],
    ['La boutique est ouverte à 9h30 le matin, sauf le lundi.', 'ouverte à 9h'],
    ['La boutique est ouverte à 9h30 le matin, sauf le lundi.', 'ouverte à 9'],
    ['Nous louons un T2 meublé à 650 € par mois.', '2 meublé à 650 €'],
    ['Le prix est 72€50 le kilo au marché du samedi.', 'Le prix est 72'],
    ['Le prix est 72€50 le kilo au marché du samedi.', '50 le kilo'],
  ])('dans « %s », « %s » reste à vérifier', (reponse, citation) => {
    expect(avisSur(reponse, citation)).toEqual([
      expect.objectContaining({ etat: 'a_verifier' }),
    ]);
  });

  it.each([
    [
      'Le magasin est ouvert de 9h à 12h, puis il ferme pour le déjeuner.',
      'ouvert de 9 h à 12 h',
      'ouvert de 9h à 12h',
    ],
    [
      'Le magasin est ouvert de 9 h 30 à 12 h, puis il ferme pour le déjeuner.',
      'ouvert de 9h30 à 12h',
      'ouvert de 9 h 30 à 12 h',
    ],
    [
      'Le budget de 2 M€ par an couvre tout le chantier.',
      'Le budget de 2',
      'Le budget de 2',
    ],
    [
      'Le prix est 72€50 le kilo au marché du samedi.',
      'Le prix est 72€50',
      'Le prix est 72€50',
    ],
    [
      'Le site affiche toujours 72 € 3 jours sur 7.',
      'affiche toujours 72',
      'affiche toujours 72 €',
    ],
    [
      'It costs €50 per user and month for the whole team.',
      '50 per user',
      '€50 per user',
    ],
  ])('dans « %s », « %s » montre « %s »', (reponse, citation, montre) => {
    expect(avisSur(reponse, citation)).toEqual([
      expect.objectContaining({ etat: 'reussi', citation: montre }),
    ]);
  });
});
