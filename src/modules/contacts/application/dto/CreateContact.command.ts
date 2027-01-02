import type { CreateContactProps } from '../../domain/Contacts';

export type CreateContactCommand = CreateContactProps & {
  readonly recommandation?: unknown;
};
