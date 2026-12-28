import type { EtatDeLaSynthese } from '../../contrats/contrat-de-l-api';

const MINUTE_MS = 60_000;
const HEURE_MS = 60 * MINUTE_MS;
const REPIT_APRES_CLOTURE_MS = 15 * MINUTE_MS;

const apres = (instant: Date, dureeMs: number): Date =>
  new Date(instant.getTime() + dureeMs);

export const clotureAutomatique = (ouverture: Date): Date =>
  apres(ouverture, 12 * HEURE_MS);

export const expirationDeLEnvoi = (maintenant: Date): Date =>
  apres(maintenant, 10 * MINUTE_MS);

export const prochainEssaiDEnvoi = (maintenant: Date): Date =>
  apres(maintenant, HEURE_MS);

export const effacableSiCloseAvant = (maintenant: Date): Date =>
  apres(maintenant, -REPIT_APRES_CLOTURE_MS);

export const effacementPrevu = (
  seance: {
    readonly fermeeLe: Date | null;
    readonly syntheseParMail: EtatDeLaSynthese | null;
  },
  maintenant: Date,
): Date | null => {
  if (seance.fermeeLe === null || seance.syntheseParMail !== 'envoyee') {
    return null;
  }
  const prevu = apres(seance.fermeeLe, REPIT_APRES_CLOTURE_MS);
  return prevu > maintenant ? prevu : maintenant;
};
