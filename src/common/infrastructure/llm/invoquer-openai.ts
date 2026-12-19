import type { ChatOpenAI } from '@langchain/openai';
import type { ZodType } from 'zod';
import { wrapUntrustedUserPayload } from './prompt-sanitize.util';

interface DemandeAuModele {
  systemBlocks: string[];
  payload: Record<string, unknown>;
  signal?: AbortSignal;
}

function messagesPourOpenAi({
  systemBlocks,
  payload,
}: DemandeAuModele): Array<{ role: 'system' | 'user'; content: string }> {
  return [
    ...systemBlocks.map((content) => ({ role: 'system' as const, content })),
    { role: 'user' as const, content: wrapUntrustedUserPayload(payload) },
  ];
}

export function invoquerOpenAi<T extends Record<string, unknown>>(
  llm: ChatOpenAI,
  schema: ZodType<T>,
  demande: DemandeAuModele,
): Promise<T> {
  return llm
    .withStructuredOutput<T>(schema)
    .invoke(messagesPourOpenAi(demande), { signal: demande.signal });
}
