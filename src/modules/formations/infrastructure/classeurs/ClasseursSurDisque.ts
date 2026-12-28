import { Injectable } from '@nestjs/common';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { estObjet } from '../../../../common/domain/objets/est-objet';
import { TYPES_DE_FICHIER } from '../../../../common/domain/types/types-de-fichier';
import { ClasseurIndisponibleError } from '../../domain/errors/FormationErrors';
import { CLASSEUR_RESERVE } from '../../domain/cours/stockage/ProprietesStockees';
import type {
  ClasseurTelecharge,
  IClasseursDeCours,
} from '../../domain/bilan/IClasseursDeCours.port';

export function classeurATelecharger(
  classeur: string,
): Omit<ClasseurTelecharge, 'contenu'> {
  const correspondance = CLASSEUR_RESERVE.exec(classeur);
  if (correspondance === null) {
    throw new Error(`Classeur hors du format servi : ${classeur}`);
  }
  const [, base, extension] = correspondance;
  return {
    nom: `${base}.${extension}`,
    type: TYPES_DE_FICHIER[extension as keyof typeof TYPES_DE_FICHIER],
  };
}

const estUnFichierAbsent = (erreur: unknown): boolean =>
  estObjet(erreur) && erreur.code === 'ENOENT';

@Injectable()
export class ClasseursSurDisque implements IClasseursDeCours {
  async lire(classeur: string): Promise<ClasseurTelecharge> {
    const servi = classeurATelecharger(classeur);
    try {
      return { ...servi, contenu: await readFile(join(__dirname, classeur)) };
    } catch (erreur) {
      throw estUnFichierAbsent(erreur)
        ? new ClasseurIndisponibleError(servi.nom)
        : erreur;
    }
  }
}
