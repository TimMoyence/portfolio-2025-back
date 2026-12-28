import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  CHAT_OPENAI_FACTORY,
  DefaultChatOpenAIFactory,
} from '../../common/infrastructure/llm/chat-openai.factory';
import {
  lireReglagesOpenAi,
  REGLAGES_OPENAI,
} from '../../common/infrastructure/llm/reglages-openai';
import { CorrigerUnAtelierUseCase } from './application/CorrigerUnAtelier.useCase';
import { EpreuvesDeCalcul } from './application/EpreuvesDeCalcul';
import { CompterUnCasRefaitUseCase } from './application/progres/CompterUnCasRefait.useCase';
import { LireLesProgresUseCase } from './application/progres/LireLesProgres.useCase';
import {
  CORRECTEUR_D_ATELIER,
  CORRECTIONS_REPOSITORY,
  DIFFICULTE_DE_L_EPREUVE,
  PROGRES_REPOSITORY,
} from './domain/ports';
import { CorrecteurOpenAi } from './infrastructure/CorrecteurOpenAi.service';
import { CorrectionsRepositoryTypeORM } from './infrastructure/Corrections.repository.typeORM';
import { CorrectionDAtelierEntity } from './infrastructure/entities/CorrectionDAtelier.entity';
import { ProgresDeFormationEntity } from './infrastructure/entities/ProgresDeFormation.entity';
import { ProgresRepositoryTypeORM } from './infrastructure/Progres.repository.typeORM';
import { AteliersController } from './interfaces/Ateliers.controller';
import { ProgresController } from './interfaces/Progres.controller';

const DIFFICULTE_EN_BITS = 15;

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CorrectionDAtelierEntity,
      ProgresDeFormationEntity,
    ]),
  ],
  controllers: [AteliersController, ProgresController],
  providers: [
    CompterUnCasRefaitUseCase,
    CorrigerUnAtelierUseCase,
    EpreuvesDeCalcul,
    LireLesProgresUseCase,
    { provide: DIFFICULTE_DE_L_EPREUVE, useValue: DIFFICULTE_EN_BITS },
    { provide: REGLAGES_OPENAI, useFactory: lireReglagesOpenAi },
    { provide: CHAT_OPENAI_FACTORY, useClass: DefaultChatOpenAIFactory },
    { provide: CORRECTEUR_D_ATELIER, useClass: CorrecteurOpenAi },
    {
      provide: CORRECTIONS_REPOSITORY,
      useClass: CorrectionsRepositoryTypeORM,
    },
    { provide: PROGRES_REPOSITORY, useClass: ProgresRepositoryTypeORM },
  ],
})
export class AteliersModule {}
