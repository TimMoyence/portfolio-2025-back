import type { Ecran } from '../../contrats/cours';
import type { PilotageDemande, PilotageEcran } from '../../contrats/pilotage';
import { PhaseFermeeError } from '../../errors/FormationErrors';
import type { ExplicationDeCorrection } from '../structure/Cours';
import { ecranRevele } from '../diffusion/EcranServi';

export function correctionsRevelables(ecran: Ecran): number | null {
  return ecran.correctionSurPlace?.explications.length ?? null;
}

export function explicationsRevelees(
  ecran: Ecran,
  pilotage: PilotageEcran | undefined,
): readonly ExplicationDeCorrection[] {
  const explications = ecran.correctionSurPlace?.explications ?? [];
  return ecranRevele(pilotage)
    ? explications
    : explications.slice(0, pilotage?.explicationsDevoilees ?? 0);
}

export function demandeDeCorrection(
  ecran: Ecran,
  demande: PilotageDemande,
): PilotageDemande {
  const revelees = demande.explicationsDevoilees;
  if (revelees === undefined || revelees === 0) {
    return demande;
  }
  const derniere = revelees === correctionsRevelables(ecran);
  return ecran.brique !== 'questionnaire' || derniere
    ? { ...demande, revele: true }
    : demande;
}

export function questionCorrigee(
  pilotage: Readonly<Record<string, PilotageEcran>>,
  ecran: Ecran,
  questionId: string,
): boolean {
  return explicationsRevelees(ecran, pilotage[ecran.id]).some(
    (explication) => explication.reference === questionId,
  );
}

export function assertQuestionNonCorrigee(
  pilotage: Readonly<Record<string, PilotageEcran>>,
  ecran: Ecran | undefined,
  questionId: string,
): void {
  if (ecran !== undefined && questionCorrigee(pilotage, ecran, questionId)) {
    throw new PhaseFermeeError(ecran.id);
  }
}
