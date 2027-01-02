import { Inject, Injectable, Logger } from '@nestjs/common';
import { enArrierePlan } from '../../../common/application/en-arriere-plan';
import { messageDErreur } from '../../../common/domain/errors/message-d-erreur';
import type { Contacts } from '../domain/Contacts';
import type { IContactNotifier } from '../domain/IContactNotifier';
import type { IContactsRepository } from '../domain/IContacts.repository';
import { MessageContactResponse } from '../domain/MessageContactResponse';
import type { IRecommandeurs } from '../domain/IRecommandeurs';
import {
  CONTACT_NOTIFIER,
  CONTACTS_REPOSITORY,
  RECOMMANDEURS,
} from '../domain/token';
import { CreateContactCommand } from './dto/CreateContact.command';
import { ContactMapper } from './mappers/Contact.mapper';

@Injectable()
export class CreateContactsUseCase {
  private readonly logger = new Logger(CreateContactsUseCase.name);

  constructor(
    @Inject(CONTACTS_REPOSITORY)
    private repo: IContactsRepository,
    @Inject(CONTACT_NOTIFIER)
    private readonly notifier: IContactNotifier,
    @Inject(RECOMMANDEURS)
    private readonly recommandeurs: IRecommandeurs,
  ) {}

  async execute({
    recommandation,
    ...data
  }: CreateContactCommand): Promise<MessageContactResponse> {
    const contact = ContactMapper.fromCreateCommand(data);
    const response = await this.repo.create(contact);

    enArrierePlan(
      this.prevenir(contact, recommandation),
      'Contact notification failed',
      this.logger,
    );

    return response;
  }

  private async prevenir(
    contact: Contacts,
    recommandation: unknown,
  ): Promise<void> {
    const recommandePar =
      recommandation === undefined
        ? null
        : await this.recommandePar(recommandation);
    await this.notifier.sendContactNotification(contact, recommandePar);
  }

  private async recommandePar(code: unknown): Promise<string | null> {
    try {
      return await this.recommandeurs.nomDe(code);
    } catch (erreur: unknown) {
      this.logger.warn(`Recommandation illisible: ${messageDErreur(erreur)}`);
      return null;
    }
  }
}
