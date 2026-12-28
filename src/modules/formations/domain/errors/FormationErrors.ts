import { DomainValidationError } from '../../../../common/domain/errors/DomainValidationError';
import { InsufficientPermissionsError } from '../../../../common/domain/errors/auth/InsufficientPermissionsError';
import { RateLimitExceededError } from '../../../../common/domain/errors/RateLimitExceededError';
import { ResourceConflictError } from '../../../../common/domain/errors/ResourceConflictError';
import { ResourceNotFoundError } from '../../../../common/domain/errors/ResourceNotFoundError';
import type { CodeDErreur } from './codes-d-erreur';

export class InvalidSessionCodeError extends DomainValidationError {
  constructor(value: string) {
    super(`Code de session invalide: ${value}`);
  }
}

export class BlankFieldError extends DomainValidationError {
  constructor(champ: string) {
    super(`${champ} ne peut pas être vide.`);
  }
}

export class FieldTooLongError extends DomainValidationError {
  constructor(champ: string, longueurMax: number) {
    super(`${champ} ne peut pas dépasser ${longueurMax} caractères.`);
  }
}

export class SessionNotFoundError extends ResourceNotFoundError {
  readonly code: CodeDErreur = 'SEANCE_INTROUVABLE';

  constructor(id: string) {
    super(`Session introuvable: ${id}`);
  }
}

export class CoursInconnuError extends ResourceNotFoundError {
  readonly code: CodeDErreur = 'COURS_INTROUVABLE';

  constructor(slug: string) {
    super(`Cours introuvable: ${slug}`);
  }
}

export class ParticipantNotFoundError extends ResourceNotFoundError {
  readonly code: CodeDErreur = 'PARTICIPANT_INTROUVABLE';

  constructor(id: string) {
    super(`Participant introuvable: ${id}`);
  }
}

export class ReponseIntrouvableError extends ResourceNotFoundError {
  readonly code: CodeDErreur = 'REPONSE_INTROUVABLE';

  constructor(questionId: string) {
    super(`Aucune production à reprendre pour la question ${questionId}`);
  }
}

export class SessionNotOwnedError extends InsufficientPermissionsError {
  constructor(sessionId: string) {
    super(`La session ${sessionId} appartient a un autre formateur`);
  }
}

export class SessionClosedError extends ResourceConflictError {
  readonly code: CodeDErreur = 'SEANCE_TERMINEE';

  constructor() {
    super(
      'La séance est terminée : les réponses ne sont plus acceptées, les résultats restent consultables.',
    );
  }
}

export class SessionNotStartedError extends ResourceConflictError {
  readonly code: CodeDErreur = 'SEANCE_NON_DEMARREE';

  constructor() {
    super(
      "La séance n'a pas encore commencé : attendez que le formateur la démarre pour envoyer vos réponses.",
    );
  }
}

export class InvalidStateTransitionError extends ResourceConflictError {
  constructor(from: string, to: string) {
    super(`Transition interdite de ${from} vers ${to}`);
  }
}

export class SeanceCompleteError extends ResourceConflictError {
  readonly code: CodeDErreur = 'SEANCE_COMPLETE';

  constructor(capacite: number) {
    super(
      `Cette séance a atteint sa capacité de ${capacite} participants : demandez au formateur de libérer une place.`,
    );
  }
}

export class PlaceDejaPriseError extends ResourceConflictError {
  readonly code: CodeDErreur = 'PLACE_DEJA_PRISE';

  constructor() {
    super(
      'Cette adresse a déjà rejoint la séance depuis un autre poste : demandez au formateur de libérer votre poste pour reprendre votre place ici.',
    );
  }
}

export class ParticipantEvinceError extends InsufficientPermissionsError {
  readonly code: CodeDErreur = 'PARTICIPANT_EVINCE';

  constructor() {
    super(
      'Le formateur vous a retiré de cette séance : vous ne pouvez la rejoindre que s’il vous réadmet.',
    );
  }
}

export class GraineRepriseError extends ResourceConflictError {
  readonly code: CodeDErreur = 'GRAINE_REPRISE';

  constructor() {
    super(
      'Le sujet de ce participant a été attribué à un autre poste depuis son éviction : la réadmission est impossible.',
    );
  }
}

export class SeedPoolExhaustedError extends ResourceConflictError {
  constructor() {
    super('Plus aucun tirage disponible pour cette session');
  }
}

export class AnswerAlreadySubmittedError extends ResourceConflictError {
  readonly code: CodeDErreur = 'REPONSE_DEJA_ENREGISTREE';

  constructor(questionId: string) {
    super(
      `Votre réponse à la question ${questionId} est déjà enregistrée : passez à la suivante.`,
    );
  }
}

export class VerdictRetenuError extends ResourceConflictError {
  readonly code: CodeDErreur = 'VERDICT_RETENU';

  constructor() {
    super(
      'Le verdict de cette question arrive à la révélation : elle ne se reprend pas.',
    );
  }
}

export class PremiereReponseAbsenteError extends ResourceConflictError {
  readonly code: CodeDErreur = 'PREMIERE_REPONSE_ABSENTE';

  constructor() {
    super(
      'Répondez d’abord à cette question : le second essai vient après une première réponse.',
    );
  }
}

export class ReponseDejaJusteError extends ResourceConflictError {
  readonly code: CodeDErreur = 'REPONSE_DEJA_JUSTE';

  constructor() {
    super('Votre première réponse est juste : il n’y a rien à reprendre.');
  }
}

export class SecondEssaiDejaEnvoyeError extends ResourceConflictError {
  readonly code: CodeDErreur = 'SECOND_ESSAI_DEJA_ENVOYE';

  constructor() {
    super('Votre second essai est déjà envoyé : il n’y en a qu’un.');
  }
}

export class SecondEssaiImpossibleError extends ResourceConflictError {
  readonly code: CodeDErreur = 'SECOND_ESSAI_IMPOSSIBLE';

  constructor() {
    super(
      'Cette question n’a que deux réponses possibles : elle ne se reprend pas.',
    );
  }
}

export class SeanceEffaceeError extends ResourceNotFoundError {
  readonly code: CodeDErreur = 'SEANCE_EFFACEE';

  constructor() {
    super('Cette séance est terminée et effacée');
  }
}

export class ReprisesEpuiseesError extends ResourceConflictError {
  readonly code: CodeDErreur = 'REPRISES_EPUISEES';

  constructor(questionId: string, soumissionsMax: number) {
    super(
      `Votre production ${questionId} a déjà été envoyée ${soumissionsMax} fois : attendez la correction.`,
    );
  }
}

export class ActiviteInconnueError extends DomainValidationError {
  readonly code: CodeDErreur = 'ACTIVITE_INCONNUE';

  constructor(screenId: string, activityId: string) {
    super(
      `L’activité ${activityId} n’existe pas sur l’écran ${screenId} de ce cours.`,
    );
  }
}

export class EcranInconnuError extends DomainValidationError {
  readonly code: CodeDErreur = 'ECRAN_INCONNU';

  constructor(screenId: string) {
    super(`L’écran ${screenId} n’existe pas dans le cours de cette séance.`);
  }
}

export class TypeDeQuestionError extends DomainValidationError {
  readonly code: CodeDErreur = 'TYPE_DE_QUESTION';

  constructor(questionId: string, raison: string) {
    super(`La question ${questionId} ${raison}.`);
  }
}

export class SaisieNonNumeriqueError extends DomainValidationError {
  readonly code: CodeDErreur = 'SAISIE_NON_NUMERIQUE';

  constructor(questionId: string) {
    super(`La saisie envoyée pour ${questionId} ne se lit pas en nombre.`);
  }
}

export class ProductionVideError extends DomainValidationError {
  readonly code: CodeDErreur = 'PRODUCTION_VIDE';

  constructor(questionId: string) {
    super(
      `Aucune saisie envoyée pour ${questionId} : répondez ou déclarez « je ne sais pas ».`,
    );
  }
}

export class ProductionInvalideError extends DomainValidationError {
  readonly code: CodeDErreur = 'PRODUCTION_INVALIDE';

  constructor(questionId: string, raison: string) {
    super(`Production refusée pour ${questionId} : ${raison}.`);
  }
}

export function refuserLaProduction(questionId: string, raison: string): never {
  throw new ProductionInvalideError(questionId, raison);
}

export class PilotageIncompatibleError extends DomainValidationError {
  constructor(screenId: string, raison: string) {
    super(`Pilotage impossible sur l’écran ${screenId} : ${raison}.`);
  }
}

export class PhaseNonMonotoneError extends ResourceConflictError {
  readonly code: CodeDErreur = 'PHASE_NON_MONOTONE';

  constructor(screenId: string) {
    super(
      `Le pilotage de l’écran ${screenId} ne revient pas en arrière : la classe a déjà vu l’étape suivante.`,
    );
  }
}

export class PhaseFermeeError extends ResourceConflictError {
  readonly code: CodeDErreur = 'PHASE_FERMEE';

  constructor(screenId: string) {
    super(
      `Cette question de l’écran ${screenId} n’est pas ouverte dans la phase en cours.`,
    );
  }
}

export class DefiInconnuError extends ResourceNotFoundError {
  readonly code: CodeDErreur = 'ACTIVITE_INCONNUE';

  constructor(defiId: string) {
    super(`Défi absent du cours de cette séance : ${defiId}`);
  }
}

export class DefiSansTentativeError extends ResourceNotFoundError {
  readonly code: CodeDErreur = 'DEFI_SANS_TENTATIVE';

  constructor(defiId: string) {
    super(
      `Les stratégies du défi ${defiId} ne sont servies qu’après votre propre tentative.`,
    );
  }
}

export class RappelsIndisponiblesError extends ResourceNotFoundError {
  constructor(slug: string) {
    super(`Aucun écran de rappel espacé dans le cours ${slug}`);
  }
}

export class EnigmeInconnueError extends ResourceNotFoundError {
  constructor(parcoursId: string, enigmeId: string) {
    super(`Énigme ${enigmeId} absente du parcours ${parcoursId}`);
  }
}

export class EnigmeVerrouilleeError extends ResourceConflictError {
  readonly code: CodeDErreur = 'ENIGME_VERROUILLEE';

  constructor(enigmeId: string) {
    super(
      `L’énigme ${enigmeId} n’est pas encore ouverte : résolvez la précédente ou épuisez ses tentatives.`,
    );
  }
}

export class EnigmeDejaResolueError extends ResourceConflictError {
  readonly code: CodeDErreur = 'ENIGME_DEJA_RESOLUE';

  constructor(enigmeId: string) {
    super(`Vous avez déjà trouvé le fragment de l’énigme ${enigmeId}.`);
  }
}

export class TentativesEpuiseesError extends ResourceConflictError {
  readonly code: CodeDErreur = 'TENTATIVES_EPUISEES';

  constructor(enigmeId: string) {
    super(
      `Les tentatives de l’énigme ${enigmeId} sont épuisées : passez à la suivante.`,
    );
  }
}

export class PieceJointeIntrouvableError extends ResourceNotFoundError {
  readonly code: CodeDErreur = 'PIECE_JOINTE_INTROUVABLE';

  constructor(screenId: string) {
    super(`L’écran ${screenId} ne joint aucun classeur réservé à la séance.`);
  }
}

export class ClasseurIndisponibleError extends ResourceNotFoundError {
  readonly code: CodeDErreur = 'PIECE_JOINTE_INTROUVABLE';

  constructor(nom: string) {
    super(`Le classeur ${nom} n’est plus disponible.`);
  }
}

export class PieceJointeRetenueError extends ResourceConflictError {
  readonly code: CodeDErreur = 'PIECE_JOINTE_RETENUE';

  constructor(screenId: string) {
    super(
      `Le classeur de l’écran ${screenId} porte les réponses d’une activité encore ouverte : il sera servi une fois sa correction révélée.`,
    );
  }
}

export class EcranNonServiError extends ResourceNotFoundError {
  readonly code: CodeDErreur = 'ECRAN_NON_SERVI';

  constructor(screenId: string) {
    super(
      `L’écran ${screenId} n’a pas encore été projeté : attendez que le formateur y arrive.`,
    );
  }
}

export class PlafondDeFluxAtteintError extends RateLimitExceededError {
  readonly code: CodeDErreur = 'PLAFOND_DE_FLUX_ATTEINT';

  constructor(cle: string) {
    super(`Plafond de flux atteint pour ${cle} sur une autre instance.`);
  }
}

export class SessionStreamLimitError extends RateLimitExceededError {
  constructor() {
    super(
      'Trop de connexions simultanées au suivi de cette séance. Fermez un onglet et réessayez.',
    );
  }
}

export class SeedAlreadyAssignedError extends ResourceConflictError {
  constructor(seed: number) {
    super(`Le tirage ${seed} est deja attribue dans cette session`);
  }
}

export class SessionCodeAlreadyActiveError extends ResourceConflictError {
  constructor(code: string) {
    super(`Le code ${code} porte deja une seance active`);
  }
}

export class RevisionDeSeanceObsoleteError extends ResourceConflictError {
  readonly code: CodeDErreur = 'REVISION_OBSOLETE';

  constructor(sessionId: string) {
    super(
      `Le pilotage de la séance ${sessionId} a changé à chaque relecture : la commande n’est pas passée, réessaie.`,
    );
  }
}

export class CoursNonConformeError extends DomainValidationError {
  constructor(slug: string, violations: readonly string[]) {
    super(`Le cours ${slug} n’est pas publiable : ${violations.join(' ; ')}`);
  }
}

export class CoursModifieError extends ResourceConflictError {
  readonly code: CodeDErreur = 'COURS_MODIFIE';

  constructor() {
    super(
      'Le cours a changé depuis l’ouverture de la séance : le formateur doit ouvrir une nouvelle séance.',
    );
  }
}
