import { estUnJour } from '../../../common/domain/dates/jour-a-paris';
import { InvalidInputError } from '../../../common/domain/errors/InvalidInputError';
import { lienHttps } from '../../../common/domain/liens/lien-web';

export function jourPrevu(saisi: string | null): string | null {
  if (saisi !== null && !estUnJour(saisi)) {
    throw new InvalidInputError('La date prévue n’existe pas.');
  }
  return saisi;
}

export function verifierLeLienDeMaquette(saisi: string): void {
  if (!lienHttps.safeParse(saisi).success) {
    throw new InvalidInputError('Le lien de la maquette commence par https://');
  }
}
