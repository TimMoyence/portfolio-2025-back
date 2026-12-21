import { buildJugement } from '../../../../test/factories/ateliers/jugements.factory';
import { monterLesAteliers } from '../../../../test/helpers/formations/ateliers/montage-des-ateliers';
import { atelierDe } from '../domain/contenus';

const ATELIER = 'prouver-son-code-avec-une-ia';
const CORRIGE = atelierDe(ATELIER, 'fr')?.corrige ?? '';
const commeLeCorrige = (texte: string): string =>
  texte.replaceAll(/(\d) h\b/gu, `$1${String.fromCodePoint(0xa0)}h`);

describe('PRV-2 · l’unité collée au nombre est retrouvée', () => {
  const { avisSurLeCritere } = monterLesAteliers();

  const avisDe = (reponse: string, citation: string) =>
    avisSurLeCritere(
      'exemple',
      [buildJugement({ critere: 'exemple', citation })],
      reponse,
      { atelier: ATELIER },
    );

  it.each([
    [
      CORRIGE,
      'Ouvert de 9h à 12h puis de 14h à 19h',
      commeLeCorrige('Ouvert de 9 h à 12 h puis de 14 h à 19 h'),
    ],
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
    [CORRIGE, '12 h puis de 14 h', commeLeCorrige('12 h puis de 14 h')],
    [
      'Le calcul de la journée doit en rendre 8 heures de travail.',
      'heures de travail',
      'heures de travail',
    ],
    [
      'Le site affiche toujours 72€ au lieu de 80€.',
      'affiche toujours 72 €',
      'affiche toujours 72€',
    ],
    [
      'Range le message dans « à vérifier », sans trancher, puis relis.',
      'Range le message dans à vérifier, sans trancher',
      'Range le message dans « à vérifier », sans trancher',
    ],
  ])('dans « %s », « %s » montre « %s »', async (reponse, citation, montre) => {
    expect(await avisDe(reponse, citation)).toEqual(
      expect.objectContaining({ etat: 'reussi', citation: montre }),
    );
  });

  it.each([
    [CORRIGE, 'Ouvert de 9h à 13h'],
    [
      'Le budget de la rénovation tient en 12 000 € pour tout.',
      'tient en 2 000 €',
    ],
    [
      'La boutique du quartier est ouverte de 19 h à 22 h le soir.',
      'ouverte de 9h à 22h',
    ],
  ])('laisse à vérifier, dans « %s », « %s »', async (reponse, citation) => {
    expect(await avisDe(reponse, citation)).toEqual(
      expect.objectContaining({ etat: 'a_verifier' }),
    );
  });
});
