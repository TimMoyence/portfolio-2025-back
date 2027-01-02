/* eslint-disable @typescript-eslint/unbound-method */
import { CreateContactsUseCase } from './CreateContacts.useCase';
import type { IContactsRepository } from '../domain/IContacts.repository';
import type { IContactNotifier } from '../domain/IContactNotifier';
import type { IRecommandeurs } from '../domain/IRecommandeurs';
import { MessageContactResponse } from '../domain/MessageContactResponse';
import { CreateContactCommand } from './dto/CreateContact.command';
import {
  createMockContactsRepo,
  createMockContactNotifier,
  createMockRecommandeurs,
} from '../../../../test/factories/contacts.factory';
import {
  attendreLAvertissement,
  espionnerLesAvertissements,
} from '../../../../test/helpers/depot/avertissements';
import { attendreResultatEtEffetsUniques } from '../../../../test/helpers/temps/effets-uniques';

describe('CreateContactsUseCase', () => {
  let useCase: CreateContactsUseCase;
  let repo: jest.Mocked<IContactsRepository>;
  let notifier: jest.Mocked<IContactNotifier>;
  let recommandeurs: jest.Mocked<IRecommandeurs>;
  const avertissements = espionnerLesAvertissements();

  const validCommand: CreateContactCommand = {
    email: 'test@example.com',
    firstName: 'Jean',
    lastName: 'Dupont',
    phone: '+33612345678',
    subject: 'Demande de contact',
    message: 'Bonjour, je souhaite vous contacter pour un projet.',
    role: 'Developpeur',
    terms: true,
  };

  beforeEach(() => {
    repo = createMockContactsRepo();
    notifier = createMockContactNotifier();
    recommandeurs = createMockRecommandeurs();
    useCase = new CreateContactsUseCase(repo, notifier, recommandeurs);
  });

  it.each([
    ['envoie la notification', () => Promise.resolve()],
    [
      'survit a l echec de la notification',
      () => Promise.reject(new Error('SMTP error')),
    ],
  ])(
    'devrait creer le contact et %s',
    async (_cas, envoi: () => Promise<void>) => {
      const expectedResponse: MessageContactResponse = {
        message: 'Contact cree',
      };
      repo.create.mockResolvedValue(expectedResponse);
      notifier.sendContactNotification.mockImplementation(envoi);

      const result = await useCase.execute(validCommand);

      attendreResultatEtEffetsUniques(
        result,
        expectedResponse,
        repo.create,
        notifier.sendContactNotification,
      );
    },
  );

  it('journalise la cause d un échec d envoi de la notification', async () => {
    repo.create.mockResolvedValue({ message: 'Contact cree' });
    notifier.sendContactNotification.mockRejectedValue(new Error('smtp down'));

    await useCase.execute(validCommand);

    await attendreLAvertissement(
      avertissements,
      'Contact notification failed: smtp down',
    );
  });

  it('répond sans attendre la recherche du code de recommandation', async () => {
    repo.create.mockResolvedValue({ message: 'Contact cree' });
    recommandeurs.nomDe.mockReturnValue(new Promise(() => undefined));

    await expect(
      useCase.execute({ ...validCommand, recommandation: 'code' }),
    ).resolves.toEqual({ message: 'Contact cree' });
  });

  it('ne cherche pas le code d un message qui n est pas gardé', async () => {
    repo.create.mockRejectedValue(new Error('base éteinte'));

    await expect(
      useCase.execute({ ...validCommand, recommandation: 'code' }),
    ).rejects.toThrow('base éteinte');
    expect(recommandeurs.nomDe).not.toHaveBeenCalled();
  });
});
