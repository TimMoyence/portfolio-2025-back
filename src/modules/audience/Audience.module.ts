import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticlesModule } from '../articles/Articles.module';
import { AuditRequestsModule } from '../audit-requests/AuditRequests.module';
import { ContactsModule } from '../contacts/Contacts.module';
import { NewsletterModule } from '../newsletter/Newsletter.module';
import { CompterUneVueUseCase } from './application/CompterUneVue.useCase';
import { LireLAudienceUseCase } from './application/LireLAudience.useCase';
import {
  AUDIENCE_REPOSITORY,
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
    { provide: PAGES_DU_SITE, useClass: PagesDuSiteService },
    { provide: TOTAUX_DU_SITE, useClass: TotauxDuSiteService },
  ],
})
export class AudienceModule {}
