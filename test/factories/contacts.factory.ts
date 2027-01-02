import type { IContactsRepository } from '../../src/modules/contacts/domain/IContacts.repository';
import type { IContactNotifier } from '../../src/modules/contacts/domain/IContactNotifier';
import type { IRecommandeurs } from '../../src/modules/contacts/domain/IRecommandeurs';
import { Contacts } from '../../src/modules/contacts/domain/Contacts';

export function buildContact(overrides?: Partial<Contacts>): Contacts {
  const contact = new Contacts();
  contact.id = 'contact-1';
  contact.email = 'jean@example.com';
  contact.firstName = 'Jean';
  contact.lastName = 'Dupont';
  contact.phone = '+33612345678';
  contact.subject = 'Demande de contact';
  contact.message = 'Bonjour, je souhaite vous contacter pour un projet.';
  contact.role = 'Developpeur';
  contact.terms = true;
  return Object.assign(contact, overrides);
}

export function createMockContactsRepo(): jest.Mocked<IContactsRepository> {
  return {
    create: jest.fn(),
    recusDepuis: jest.fn().mockResolvedValue(0),
  };
}

export function createMockContactNotifier(): jest.Mocked<IContactNotifier> {
  return {
    sendContactNotification: jest.fn(),
  };
}

export function createMockRecommandeurs(): jest.Mocked<IRecommandeurs> {
  return { nomDe: jest.fn().mockResolvedValue(null) };
}
