import { Contacts } from './Contacts';

export interface IContactNotifier {
  sendContactNotification(
    contact: Contacts,
    recommandePar: string | null,
  ): Promise<void>;
}
