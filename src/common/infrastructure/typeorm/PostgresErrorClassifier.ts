import { QueryFailedError, type ObjectLiteral, type Repository } from 'typeorm';
import { estObjet } from '../../domain/objets/est-objet';

const POSTGRES_UNIQUE_VIOLATION = '23505';
const POSTGRES_FOREIGN_KEY_VIOLATION = '23503';

interface PostgresDriverError {
  code?: string;
  constraint?: string;
}

export abstract class PostgresErrorClassifier {
  protected enregistrerSansDoublon<E extends ObjectLiteral>(
    repo: Repository<E>,
    entite: E,
    erreurSiDoublon: () => Error,
  ): Promise<E> {
    return this.sansDoublon(() => repo.save(entite), erreurSiDoublon);
  }

  protected sansDoublon<T>(
    ecriture: () => Promise<T>,
    erreurSiDoublon: () => Error,
  ): Promise<T> {
    return this.traduire(POSTGRES_UNIQUE_VIOLATION, ecriture, erreurSiDoublon);
  }

  protected sansOrphelin<T>(
    ecriture: () => Promise<T>,
    erreurSiParentAbsent: () => Error,
  ): Promise<T> {
    return this.traduire(
      POSTGRES_FOREIGN_KEY_VIOLATION,
      ecriture,
      erreurSiParentAbsent,
    );
  }

  private async traduire<T>(
    violation: string,
    ecriture: () => Promise<T>,
    erreurDuDomaine: () => Error,
  ): Promise<T> {
    try {
      return await ecriture();
    } catch (error) {
      if (this.driverErrorOf(error)?.code === violation) {
        throw erreurDuDomaine();
      }
      throw error;
    }
  }

  protected isUniqueViolation(error: unknown): boolean {
    return this.driverErrorOf(error)?.code === POSTGRES_UNIQUE_VIOLATION;
  }

  protected uniqueViolationConstraint(error: unknown): string | undefined {
    if (!this.isUniqueViolation(error)) return undefined;
    return this.driverErrorOf(error)?.constraint;
  }

  private driverErrorOf(error: unknown): PostgresDriverError | undefined {
    if (error instanceof QueryFailedError) {
      return error.driverError as PostgresDriverError;
    }
    if (estObjet(error) && 'code' in error) {
      return error as PostgresDriverError;
    }
    return undefined;
  }
}
