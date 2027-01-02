import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ARTICLES_REPOSITORY } from '../articles/application/articles.repository';
import { ArticlesModule } from '../articles/Articles.module';
import { AuditRequestsModule } from '../audit-requests/AuditRequests.module';
import { AUDIT_REQUESTS_REPOSITORY } from '../audit-requests/domain/token';
import { ContactsModule } from '../contacts/Contacts.module';
import { CONTACTS_REPOSITORY } from '../contacts/domain/token';
import { NEWSLETTER_REPOSITORY } from '../newsletter/domain/token';
import { NewsletterModule } from '../newsletter/Newsletter.module';
import { CompterUneVueUseCase } from './application/CompterUneVue.useCase';
import { LireLAudienceUseCase } from './application/LireLAudience.useCase';
import {
  type AbonnesConfirmes,
  type ArticlesPublies,
  AUDIENCE_REPOSITORY,
  type DemandesRecues,
  type MessagesRecus,
  PAGES_DU_SITE,
  TOTAUX_DU_SITE,
} from './domain/ports';
import { AudienceRepositoryTypeORM } from './infrastructure/Audience.repository.typeORM';
import { VuesDUnePageEntity } from './infrastructure/entities/VuesDUnePage.entity';
import { PagesDuSiteService } from './infrastructure/PagesDuSite.service';
import { TotauxDuSiteService } from './infrastructure/TotauxDuSite.service';
import { AudienceController } from './interfaces/Audience.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([VuesDUnePageEntity]),
    ArticlesModule,
    AuditRequestsModule,
    ContactsModule,
    NewsletterModule,
  ],
  controllers: [AudienceController],
  providers: [
    CompterUneVueUseCase,
    LireLAudienceUseCase,
    { provide: AUDIENCE_REPOSITORY, useClass: AudienceRepositoryTypeORM },
    {
      provide: PAGES_DU_SITE,
      inject: [ARTICLES_REPOSITORY],
      useFactory: (articles: ArticlesPublies) =>
        new PagesDuSiteService(articles),
    },
    {
      provide: TOTAUX_DU_SITE,
      inject: [
        AUDIT_REQUESTS_REPOSITORY,
        CONTACTS_REPOSITORY,
        NEWSLETTER_REPOSITORY,
      ],
      useFactory: (
        demandes: DemandesRecues,
        messages: MessagesRecus,
        abonnes: AbonnesConfirmes,
      ) => new TotauxDuSiteService(demandes, messages, abonnes),
    },
  ],
})
export class AudienceModule {}
