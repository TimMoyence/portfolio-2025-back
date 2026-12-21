import { buildJugement } from '../../../../../../test/factories/ateliers/jugements.factory';
import { ecarterLesConsignes } from '../ecarter-les-consignes';
import { rendreLAvis } from '../rendre-l-avis';

const CRITERE = { id: 'source', intitule: 'La source', attendu: 'Un lien' };

const avisSur = (reponse: string, citation: string) =>
  rendreLAvis(
    [CRITERE],
    [buildJugement({ citation })],
    ecarterLesConsignes(reponse),
  );

describe('PRV-5 · un nombre suivi de son multiplicateur garde son unité', () => {
  it.each([
    [
      'Le budget tient en 15k€ par an pour tout le chantier.',
      'Le budget tient en 15k€',
      'Le budget tient en 15k€',
    ],
    [
      'Le budget tient en 15k€ par an pour tout le chantier.',
      'Le budget tient en 15k',
      'Le budget tient en 15k€',
    ],
    [
      'Le budget tient en 15 k€ par an pour tout le chantier.',
      'Le budget tient en 15 k€',
      'Le budget tient en 15 k€',
    ],
    [
      'Le budget de 2 M€ par an couvre tout le chantier.',
      'Le budget de 2 M',
      'Le budget de 2 M€',
    ],
    [
      'Le budget de 2 M€ par an couvre tout le chantier.',
      'Le budget de 2',
      'Le budget de 2',
    ],
    [
      'Il doit en rendre 8 heures de travail chaque jour.',
      'rendre 8 heures de travail',
      'rendre 8 heures de travail',
    ],
    [
      'The fee goes from 5 to $10 per user each month.',
      'fee goes from 5 to',
      'fee goes from 5 to',
    ],
    [
      'Le tarif passe de 5 à €10 par mois pour chaque compte.',
      'tarif passe de 5 à',
      'tarif passe de 5 à',
    ],
    [
      'Il travaille 8 h €200 la journée, sans compter les frais.',
      'Il travaille 8 h',
      'Il travaille 8 h',
    ],
    [
      'Le site affiche toujours 72 € 3 jours sur 7.',
      'affiche toujours 72',
      'affiche toujours 72 €',
    ],
    [
      'Le budget tient en 15k€ 2 fois par an, sans dépassement.',
      'Le budget tient en 15k',
      'Le budget tient en 15k€',
    ],
  ])('dans « %s », « %s » montre « %s »', (reponse, citation, montre) => {
    expect(avisSur(reponse, citation)).toEqual([
      expect.objectContaining({ etat: 'reussi', citation: montre }),
    ]);
  });
});
