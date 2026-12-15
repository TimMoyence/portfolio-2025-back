import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdministrationDesProspects } from './application/AdministrationDesProspects.service';
import { SuiviDesVisites } from './application/SuiviDesVisites.service';
import {
  LOCALISATEUR,
  NOTIFICATEUR_DE_PROSPECTION,
  PROSPECTION_REPOSITORY,
} from './domain/ports';
import { ouvrirLaBaseDeVilles } from './infrastructure/base-de-villes';
import { EvenementDeProspectEntity } from './infrastructure/entities/EvenementDeProspect.entity';
import { MessageDeProspectEntity } from './infrastructure/entities/MessageDeProspect.entity';
import { ProspectEntity } from './infrastructure/entities/Prospect.entity';
import { LocalisateurDbIp } from './infrastructure/LocalisateurDbIp';
import { ProspectionRepositoryTypeORM } from './infrastructure/Prospection.repository.typeORM';
import { ProspectionMailer } from './infrastructure/ProspectionMailer.service';
import { AdministrationDesProspectsController } from './interfaces/AdministrationDesProspects.controller';
import { LienCourtController } from './interfaces/LienCourt.controller';

export const CONTROLEURS_DE_LA_PROSPECTION = [
  LienCourtController,
  AdministrationDesProspectsController,
];

export const SERVICES_DE_LA_PROSPECTION = [
  SuiviDesVisites,
  AdministrationDesProspects,
];

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProspectEntity,
      EvenementDeProspectEntity,
      MessageDeProspectEntity,
    ]),
  ],
  controllers: CONTROLEURS_DE_LA_PROSPECTION,
  providers: [
    ...SERVICES_DE_LA_PROSPECTION,
    { provide: PROSPECTION_REPOSITORY, useClass: ProspectionRepositoryTypeORM },
    { provide: NOTIFICATEUR_DE_PROSPECTION, useClass: ProspectionMailer },
    {
      provide: LOCALISATEUR,
      useFactory: () => new LocalisateurDbIp(ouvrirLaBaseDeVilles()),
    },
  ],
})
export class ProspectionModule {}
