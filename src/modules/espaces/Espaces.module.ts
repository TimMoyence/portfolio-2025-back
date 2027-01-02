import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdministrationDesEspaces } from './application/AdministrationDesEspaces.service';
import { EspaceDuClient } from './application/EspaceDuClient.service';
import { Recommandeurs } from './application/Recommandeurs.service';
import { ESPACES_REPOSITORY, NOTIFICATEUR_DES_ESPACES } from './domain/ports';
import { EffacementDesEspacesClos } from './infrastructure/EffacementDesEspacesClos.service';
import { EntreeDEspaceEntity } from './infrastructure/entities/EntreeDEspace.entity';
import { EspaceEntity } from './infrastructure/entities/Espace.entity';
import { EspacesRepositoryTypeORM } from './infrastructure/Espaces.repository.typeORM';
import { EspacesMailer } from './infrastructure/EspacesMailer.service';
import { AdministrationDesEspacesController } from './interfaces/AdministrationDesEspaces.controller';
import { EspaceDuClientController } from './interfaces/EspaceDuClient.controller';

@Module({
  imports: [TypeOrmModule.forFeature([EspaceEntity, EntreeDEspaceEntity])],
  controllers: [EspaceDuClientController, AdministrationDesEspacesController],
  providers: [
    EspaceDuClient,
    AdministrationDesEspaces,
    EffacementDesEspacesClos,
    Recommandeurs,
    { provide: ESPACES_REPOSITORY, useClass: EspacesRepositoryTypeORM },
    { provide: NOTIFICATEUR_DES_ESPACES, useClass: EspacesMailer },
  ],
  exports: [Recommandeurs],
})
export class EspacesModule {}
