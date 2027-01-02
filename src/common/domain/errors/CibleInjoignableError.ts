import { DomainError } from './DomainError';

export class CibleInjoignableError extends DomainError {
  readonly code = 'injoignable';

  constructor() {
    super('Page injoignable.');
  }
}
