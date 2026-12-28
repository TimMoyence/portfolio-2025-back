import type { Cours } from '../../../../src/modules/formations/domain/contrats/cours';
import {
  estReservee,
  questionsDuCours,
} from '../../../../src/modules/formations/domain/cours/structure/Cours';

export interface PieceJointeDuCours {
  readonly ecran: string;
  readonly diffusion: string;
  readonly reservee: boolean;
  readonly fichier: string;
}

export function piecesJointesDuCours(cours: Cours): PieceJointeDuCours[] {
  return cours.ecrans.flatMap((ecran) =>
    ecran.pieceJointe === undefined
      ? []
      : [
          {
            ecran: ecran.id.slice(6, 11),
            diffusion: ecran.diffusion,
            reservee: estReservee(ecran.pieceJointe),
            fichier: estReservee(ecran.pieceJointe)
              ? ecran.pieceJointe.classeur
              : ecran.pieceJointe.fichier,
          },
        ],
  );
}

export function tolerancesDuCours(cours: Cours): Record<string, unknown> {
  return Object.fromEntries(
    questionsDuCours(cours).flatMap((question) =>
      question.type === 'numeric' ? [[question.id, question.tolerance]] : [],
    ),
  );
}
