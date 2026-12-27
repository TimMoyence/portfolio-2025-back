import { FormationsParticipantsController } from '../../../src/modules/formations/interfaces/FormationsParticipants.controller';
import { FormationsStudentController } from '../../../src/modules/formations/interfaces/etudiant/FormationsStudent.controller';

export function createMockFormationsParticipantsDependances() {
  return {
    participants: { execute: jest.fn() },
    evincerParticipant: { execute: jest.fn() },
    readmettreParticipant: { execute: jest.fn() },
    libererPoste: { execute: jest.fn() },
  };
}

export function buildFormationsParticipantsController(
  dependances: ReturnType<typeof createMockFormationsParticipantsDependances>,
): FormationsParticipantsController {
  return new FormationsParticipantsController(
    dependances.participants as never,
    dependances.evincerParticipant as never,
    dependances.readmettreParticipant as never,
    dependances.libererPoste as never,
  );
}

export function createMockFormationsStudentDependances() {
  return {
    joinSession: { execute: jest.fn() },
    submitAnswer: { execute: jest.fn() },
    submitProduction: { execute: jest.fn() },
    evaluerFeuille: { execute: jest.fn() },
    secondEssai: { execute: jest.fn() },
    bilanEtudiant: { execute: jest.fn(), telecharger: jest.fn() },
    evaluerTableau: { execute: jest.fn() },
    evaluerMachine: { execute: jest.fn() },
    tenterEnigme: { execute: jest.fn() },
    declarerJalon: { execute: jest.fn() },
    defis: { tenter: jest.fn(), strategies: jest.fn() },
    lireEtatParticipant: { execute: jest.fn() },
    lireRappels: { execute: jest.fn() },
    recordIncidents: { execute: jest.fn() },
    streamSession: { execute: jest.fn() },
    lireSujet: { execute: jest.fn() },
    telechargerPieceJointe: { pourLeParticipant: jest.fn() },
    saveFreeResponse: { execute: jest.fn() },
    tokens: { sign: jest.fn() },
    codeScan: { assertPasDeBalayage: jest.fn(), enregistrerEchec: jest.fn() },
  };
}

type DependancesFormationsStudent = ReturnType<
  typeof createMockFormationsStudentDependances
>;

export function buildFormationsStudentController(
  dependances: DependancesFormationsStudent,
): FormationsStudentController {
  return new FormationsStudentController(
    dependances.joinSession as never,
    dependances.submitAnswer as never,
    dependances.secondEssai as never,
    dependances.bilanEtudiant as never,
    dependances.submitProduction as never,
    dependances.evaluerFeuille as never,
    dependances.evaluerTableau as never,
    dependances.evaluerMachine as never,
    dependances.tenterEnigme as never,
    dependances.declarerJalon as never,
    dependances.defis as never,
    dependances.lireEtatParticipant as never,
    dependances.lireRappels as never,
    dependances.recordIncidents as never,
    dependances.streamSession as never,
    dependances.lireSujet as never,
    dependances.telechargerPieceJointe as never,
    dependances.saveFreeResponse as never,
    dependances.tokens as never,
    dependances.codeScan as never,
  );
}
