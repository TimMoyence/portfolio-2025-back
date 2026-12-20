import { Inject, Injectable } from '@nestjs/common';
import { ChatOpenAI } from '@langchain/openai';
import { REGLAGES_OPENAI, type ReglagesOpenAi } from './reglages-openai';

export const CHAT_OPENAI_FACTORY = Symbol('CHAT_OPENAI_FACTORY');

interface ChatOpenAIOptions {
  temperature?: number;
}

export interface ChatOpenAIFactory {
  create(timeoutMs: number, options?: ChatOpenAIOptions): ChatOpenAI;
}

@Injectable()
export class DefaultChatOpenAIFactory implements ChatOpenAIFactory {
  constructor(
    @Inject(REGLAGES_OPENAI)
    private readonly reglages: ReglagesOpenAi,
  ) {}

  create(timeoutMs: number, options: ChatOpenAIOptions = {}): ChatOpenAI {
    return new ChatOpenAI({
      apiKey: this.reglages.openAiApiKey,
      model: this.reglages.llmModel,
      timeout: timeoutMs,
      maxRetries: 0,
      temperature: options.temperature ?? 0.2,
    });
  }
}
