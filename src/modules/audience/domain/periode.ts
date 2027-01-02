import { decalerLeJour } from '../../../common/domain/dates/jour-a-paris';
import { InvalidInputError } from '../../../common/domain/errors/InvalidInputError';

export const PERIODES = [7, 30, 90] as const;

export type Periode = (typeof PERIODES)[number];

export const PERIODE_REFUSEE = 'La période vaut 7, 30 ou 90 jours.';

export function periodeDemandee(brute: unknown): Periode {
  const periode = PERIODES.find((jours) => String(jours) === brute);
  if (periode === undefined) throw new InvalidInputError(PERIODE_REFUSEE);
  return periode;
}

export function joursDeLaPeriode(
  dernier: string,
  periode: Periode,
): readonly string[] {
  return Array.from({ length: periode }, (_, rang) =>
    decalerLeJour(dernier, { jours: rang + 1 - periode }),
  );
}
