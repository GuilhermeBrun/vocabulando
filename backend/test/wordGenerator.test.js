import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import Anthropic from '@anthropic-ai/sdk';
import { CLAUDE_MODEL, generateWordsWithClaude } from '../src/services/claudeService.js';
import { generateWords, providerFor } from '../src/services/wordGenerator.js';
import { WordGenerationError } from '../src/services/words.js';

const words = [
  {
    word: 'curious',
    translation: 'curioso',
    description: 'Interessado em aprender ou descobrir algo.',
    useCase: 'She is curious about other cultures.',
  },
  {
    word: 'borrow',
    translation: 'pegar emprestado',
    description: 'Pegar algo com a intenção de devolver.',
    useCase: 'Can I borrow your pen?',
  },
];

function fakeClaude(reply) {
  const calls = [];
  return {
    calls,
    messages: {
      async create(params) {
        calls.push(params);
        return typeof reply === 'function' ? reply() : reply;
      },
    },
  };
}

function claudeReply(text, stopReason = 'end_turn') {
  return { stop_reason: stopReason, content: [{ type: 'text', text }] };
}

function apiError(status) {
  return Anthropic.APIError.generate(
    status,
    { type: 'error', error: { type: 'error', message: 'falha simulada' } },
    'falha simulada',
    new Headers(),
  );
}

function rejectsWithStatus(promise, status) {
  return assert.rejects(
    promise,
    (error) => error instanceof WordGenerationError && error.status === status,
  );
}

describe('escolha do provedor pela AI_API_KEY', () => {
  it('chave da Anthropic usa o Claude; qualquer outra, a OpenAI', () => {
    assert.equal(providerFor('sk-ant-api03-exemplo'), 'claude');
    assert.equal(providerFor('sk-proj-exemplo'), 'openai');
    assert.equal(providerFor('sk-exemplo'), 'openai');
  });

  it('sem chave configurada responde 503', async () => {
    await rejectsWithStatus(generateWords(2, ''), 503);
    await rejectsWithStatus(generateWords(2, undefined), 503);
  });
});

describe('geração com o Claude', () => {
  it('pede o JSON estruturado ao Haiku, sem raciocínio estendido, e devolve as palavras', async () => {
    const client = fakeClaude(claudeReply(JSON.stringify({ words })));

    const result = await generateWordsWithClaude(2, { client });

    assert.deepEqual(result, words);
    const [params] = client.calls;
    assert.equal(params.model, CLAUDE_MODEL);
    assert.equal(CLAUDE_MODEL, 'claude-haiku-5-5');
    assert.deepEqual(params.thinking, { type: 'disabled' });
    assert.equal(params.output_config.effort, 'low');
    assert.equal(params.output_config.format.type, 'json_schema');
    assert.match(params.messages[0].content, /exatamente 2 palavras/);
  });

  it('recusa do modelo vira erro 502', async () => {
    const client = fakeClaude(claudeReply('', 'refusal'));
    await rejectsWithStatus(generateWordsWithClaude(2, { client }), 502);
  });

  it('JSON inválido ou com palavras de menos vira erro 502', async () => {
    await rejectsWithStatus(
      generateWordsWithClaude(2, { client: fakeClaude(claudeReply('{"words": [')) }),
      502,
    );
    await rejectsWithStatus(
      generateWordsWithClaude(3, { client: fakeClaude(claudeReply(JSON.stringify({ words }))) }),
      502,
    );
  });

  it('limite de pedidos vira 429 e falha da Anthropic vira 503', async () => {
    await rejectsWithStatus(
      generateWordsWithClaude(2, {
        client: fakeClaude(() => {
          throw apiError(429);
        }),
      }),
      429,
    );
    await rejectsWithStatus(
      generateWordsWithClaude(2, {
        client: fakeClaude(() => {
          throw apiError(529);
        }),
      }),
      503,
    );
  });

  it('chave inválida ou falha de rede vira 502', async () => {
    await rejectsWithStatus(
      generateWordsWithClaude(2, {
        client: fakeClaude(() => {
          throw apiError(401);
        }),
      }),
      502,
    );
    await rejectsWithStatus(
      generateWordsWithClaude(2, {
        client: fakeClaude(() => {
          throw new Anthropic.APIConnectionError({ message: 'sem rede' });
        }),
      }),
      502,
    );
  });
});
