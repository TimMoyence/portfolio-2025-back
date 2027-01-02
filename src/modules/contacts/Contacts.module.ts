import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EspacesModule } from '../espaces/Espaces.module';
import { Recommandeurs } from '../espaces/application/Recommandeurs.service';
import { CreateContactsUseCase } from './application/CreateContacts.useCase';
import {
  CONTACT_NOTIFIER,
  CONTACTS_REPOSITORY,
  RECOMMANDEURS,
} from './domain/token';
import { ContactMailerService } from './infrastructure/ContactMailer.service';
import { ContactsRepositoryTypeORM } from './infrastructure/Contacts.repository.typeORM';
import { ContactMessagesEntity } from './infrastructure/entities/ContactMessage.entity';
import { ContactsController } from './interfaces/Contacts.controller';

const CONTACTS_USE_CASES = [CreateContactsUseCase];

@Module({
  imports: [TypeOrmModule.forFeature([ContactMessagesEntity]), EspacesModule],
  controllers: [ContactsController],
  providers: [
    ...CONTACTS_USE_CASES,
    { provide: RECOMMANDEURS, useExisting: Recommandeurs },
    {
      provide: CONTACT_NOTIFIER,
      useClass: ContactMailerService,
    },
    {
      provide: CONTACTS_REPOSITORY,
      useClass: ContactsRepositoryTypeORM,
    },
  ],
  exports: [CONTACTS_REPOSITORY],
})
export class ContactsModule {}
