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
import {
  CORRECTEUR_D_ATELIER,
  CORRECTIONS_REPOSITORY,
  DIFFICULTE_DE_L_EPREUVE,
} from './domain/ports';
import { CorrecteurOpenAi } from './infrastructure/CorrecteurOpenAi.service';
import { CorrectionsRepositoryTypeORM } from './infrastructure/Corrections.repository.typeORM';
import { CorrectionDAtelierEntity } from './infrastructure/entities/CorrectionDAtelier.entity';
import { AteliersController } from './interfaces/Ateliers.controller';

const DIFFICULTE_EN_BITS = 15;

@Module({
  imports: [TypeOrmModule.forFeature([CorrectionDAtelierEntity])],
  controllers: [AteliersController],
  providers: [
    CorrigerUnAtelierUseCase,
    EpreuvesDeCalcul,
    { provide: DIFFICULTE_DE_L_EPREUVE, useValue: DIFFICULTE_EN_BITS },
    { provide: REGLAGES_OPENAI, useFactory: lireReglagesOpenAi },
    { provide: CHAT_OPENAI_FACTORY, useClass: DefaultChatOpenAIFactory },
    { provide: CORRECTEUR_D_ATELIER, useClass: CorrecteurOpenAi },
    {
      provide: CORRECTIONS_REPOSITORY,
      useClass: CorrectionsRepositoryTypeORM,
    },
  ],
})
export class AteliersModule {}
