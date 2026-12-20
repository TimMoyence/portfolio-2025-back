import {
  envInt,
  envString,
} from '../../../config/environnement/env-readers.util';

export const REGLAGES_OPENAI = Symbol('REGLAGES_OPENAI');

export interface ReglagesOpenAi {
  openAiApiKey?: string;
  llmModel: string;
  llmInflightMax: number;
}

export function lireReglagesOpenAi(): ReglagesOpenAi {
  return {
    openAiApiKey: envString('OPENAI_API_KEY'),
    llmModel: envString('AUDIT_LLM_MODEL') ?? 'gpt-4o-mini',
    llmInflightMax: Math.max(1, envInt('AUDIT_LLM_INFLIGHT_MAX', 8)),
  };
}
