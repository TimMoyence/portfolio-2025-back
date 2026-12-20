import { Inject, Injectable } from '@nestjs/common';
import { z } from 'zod';
import type { SupportedLocale } from '../../../common/domain/value-objects/LocaleCode';
import {
  CHAT_OPENAI_FACTORY,
  type ChatOpenAIFactory,
} from '../../../common/infrastructure/llm/chat-openai.factory';
import { invoquerOpenAi } from '../../../common/infrastructure/llm/invoquer-openai';
import {
  getSharedLlmInFlightLimiter,
  withHardTimeout,
} from '../../../common/infrastructure/llm/llm-execution.guardrails';
import {
  REGLAGES_OPENAI,
  type ReglagesOpenAi,
} from '../../../common/infrastructure/llm/reglages-openai';
import type { Atelier } from '../domain/Atelier';
import type { JugementDUnCritere } from '../domain/Correction';
import type { CorrecteurDAtelier } from '../domain/ports';
import { consignesAuModele } from './consignes-au-modele';

const DELAI_TOTAL_MS = 20_000;

const JUGEMENTS = z.object({
  jugements: z.array(
    z.object({
      critere: z.string(),
      rempli: z.boolean(),
      citation: z.string(),
      conseil: z.string(),
    }),
  ),
});

class CleOpenAiAbsenteError extends Error {
  override readonly name = 'CleOpenAiAbsenteError';
}

@Injectable()
export class CorrecteurOpenAi implements CorrecteurDAtelier {
  constructor(
    @Inject(REGLAGES_OPENAI) private readonly reglages: ReglagesOpenAi,
    @Inject(CHAT_OPENAI_FACTORY) private readonly fabrique: ChatOpenAIFactory,
  ) {}

  async juger(
    atelier: Atelier,
    langue: SupportedLocale,
    reponse: string,
  ): Promise<readonly JugementDUnCritere[]> {
    if (!this.reglages.openAiApiKey) throw new CleOpenAiAbsenteError();
    const llm = this.fabrique.create(DELAI_TOTAL_MS, { temperature: 0 });
    const file = getSharedLlmInFlightLimiter(this.reglages.llmInflightMax);
    const sortie = await withHardTimeout(
      'correction d’atelier',
      DELAI_TOTAL_MS,
      (signal) =>
        file.run(() => {
          signal.throwIfAborted();
          return invoquerOpenAi(llm, JUGEMENTS, {
            systemBlocks: consignesAuModele(atelier, langue),
            payload: { reponse },
            signal,
          });
        }),
    );
    return JUGEMENTS.parse(sortie).jugements;
  }
}
