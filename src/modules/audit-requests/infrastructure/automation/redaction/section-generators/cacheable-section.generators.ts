import type { ChatOpenAI } from '@langchain/openai';
import type { ZodType } from 'zod';
import type { AuditLocale } from '../../../../domain/traitement/audit-locale.util';
import type {
  ClientCommsSection,
  ExecutiveSection,
  ExecutionSection,
  FanoutSection,
  FanoutSectionName,
  PrioritySection,
} from '../schemas/audit-report.schemas';
import {
  clientCommsSectionSchema,
  executiveSectionSchema,
  executionSectionSchema,
  prioritySectionSchema,
} from '../schemas/audit-report.schemas';
import { invoquerOpenAi } from '../../../../../../common/infrastructure/llm/invoquer-openai';
import { CachingSectionRunner } from './caching-section.runner';
import {
  buildSystemBlocks,
  type SectionAPrompt,
} from './section-prompts.builder';

interface CacheableSectionDeps {
  cachingRunner: CachingSectionRunner;
}

interface CacheableSectionArgs {
  llm: ChatOpenAI;
  payload: Record<string, unknown>;
  locale: AuditLocale;
  retryMode: boolean;
  signal?: AbortSignal;
}

export type ArgsDeGeneration = Omit<CacheableSectionArgs, 'retryMode'> & {
  retryMode?: boolean;
};

type GenerateurDeSection<T> = (
  deps: CacheableSectionDeps,
  args: CacheableSectionArgs,
) => Promise<T>;

function generateurDeSection<T extends FanoutSection>(
  section: Exclude<SectionAPrompt, 'user_summary'>,
  schema: ZodType<T>,
): GenerateurDeSection<T> {
  return (deps, { llm, payload, locale, retryMode, signal }) => {
    const systemBlocks = buildSystemBlocks(section, locale, retryMode);
    return deps.cachingRunner.run<T>({
      section,
      schema,
      systemBlocks,
      payload,
      signal,
      openAiFallback: () =>
        invoquerOpenAi(llm, schema, { systemBlocks, payload, signal }),
    });
  };
}

export const GENERATEURS_DE_SECTION: Record<
  FanoutSectionName,
  GenerateurDeSection<FanoutSection>
> = {
  executiveSection: generateurDeSection<ExecutiveSection>(
    'executive',
    executiveSectionSchema,
  ),
  prioritySection: generateurDeSection<PrioritySection>(
    'priority',
    prioritySectionSchema,
  ),
  executionSection: generateurDeSection<ExecutionSection>(
    'execution',
    executionSectionSchema,
  ),
  clientCommsSection: generateurDeSection<ClientCommsSection>(
    'client_comms',
    clientCommsSectionSchema,
  ),
};
