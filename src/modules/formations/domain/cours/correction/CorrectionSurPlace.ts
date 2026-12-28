import type { Ecran } from '../../contrats/cours';
import type { PilotageDemande, PilotageEcran } from '../../contrats/pilotage';
import { PhaseFermeeError } from '../../errors/FormationErrors';
import { questionCorrigee } from '../diffusion/EcranServi';

export function correctionsRevelables(ecran: Ecran): number | null {
  return ecran.correctionSurPlace?.explications.length ?? null;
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

export function assertQuestionNonCorrigee(
  pilotage: Readonly<Record<string, PilotageEcran>>,
  ecran: Ecran | undefined,
  questionId: string,
): void {
  if (ecran !== undefined && questionCorrigee(pilotage, ecran, questionId)) {
    throw new PhaseFermeeError(ecran.id);
  }
}
