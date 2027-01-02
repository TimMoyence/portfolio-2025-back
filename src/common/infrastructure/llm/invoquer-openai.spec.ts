import { z } from 'zod';
import { createStructuredOutputLlmStub } from '../../../../test/factories/audits/section-generator.factory';
import {
  attendreUnPayloadEmballe,
  BALISE_FERMANTE_INJECTEE,
} from '../../../../test/helpers/reseau/appels-llm';
import { lireReglagesOpenAi } from './reglages-openai';
import { invoquerOpenAi } from './invoquer-openai';

describe('invoquerOpenAi', () => {
  it('envoie les consignes en système et le texte reçu en donnée emballée', async () => {
    const sortie = { ok: true };
    const schema = z.object({ ok: z.boolean() });
    const { signal } = new AbortController();
    const invoke = jest.fn().mockResolvedValue(sortie);
    const { llm, withStructuredOutput } = createStructuredOutputLlmStub(invoke);

    await expect(
      invoquerOpenAi(llm, schema, {
        systemBlocks: ['avertissement'],
        payload: { texte: BALISE_FERMANTE_INJECTEE },
        signal,
      }),
    ).resolves.toBe(sortie);

    expect(withStructuredOutput).toHaveBeenCalledWith(schema);
    expect(invoke).toHaveBeenCalledWith(expect.anything(), { signal });
    attendreUnPayloadEmballe(invoke, 'avertissement');
  });
});

describe('lireReglagesOpenAi', () => {
  const avant = { ...process.env };

  afterEach(() => {
    process.env = { ...avant };
  });

  it.each([
    [{}, { llmModel: 'gpt-4o-mini', llmInflightMax: 8 }],
    [
      {
        OPENAI_API_KEY: 'cle-de-test',
        AUDIT_LLM_MODEL: 'modele-de-test',
        AUDIT_LLM_INFLIGHT_MAX: '0',
      },
      {
        openAiApiKey: 'cle-de-test',
        llmModel: 'modele-de-test',
        llmInflightMax: 1,
      },
    ],
  ])('lit %p', (environnement, reglages) => {
    process.env = { ...environnement };

    expect(lireReglagesOpenAi()).toEqual(reglages);
  });
});
