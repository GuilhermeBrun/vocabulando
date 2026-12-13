import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/index.js';
import {
  cleanWords,
  WordGenerationError,
} from '../src/services/openaiService.js';

const validWords = [
  {
    word: 'curious',
    translation: 'curioso',
    description: 'Interessado em aprender ou descobrir algo.',
    useCase: 'She is curious about other cultures.',
  },
  {
    word: 'borrow',
    translation: 'pegar emprestado',
    description: 'Pegar algo emprestado com a intenção de devolver.',
    useCase: 'Can I borrow your dictionary?',
  },
];

describe('validação das palavras geradas', () => {
  it('remove palavras e significados repetidos e descarta exemplos inválidos', () => {
    const result = cleanWords(
      [
        validWords[0],
        {
          word: 'nosy',
          translation: 'Curioso',
          description: 'Que faz perguntas sobre os outros.',
          useCase: 'He is nosy about their plans.',
        },
        {
          word: 'learn',
          translation: 'aprender',
          description: 'Adquirir conhecimento.',
          useCase: 'She studies every day.',
        },
        {
          word: 'borrow',
          description: ' Pegar algo emprestado com a intenção de devolver. ',
          useCase: ' Can I borrow your dictionary? ',
        },
      ],
      2,
    );

    assert.deepEqual(result, [
      validWords[0],
      {
        word: 'borrow',
        description: 'Pegar algo emprestado com a intenção de devolver.',
        useCase: 'Can I borrow your dictionary?',
      },
    ]);
  });

  it('falha quando não há N palavras válidas e únicas', () => {
    assert.throws(
      () => cleanWords([validWords[0]], 2),
      (error) => error instanceof WordGenerationError && error.status === 502,
    );
  });
});

describe('API Vocabulando', () => {
  let server;
  let baseUrl;

  before(async () => {
    const app = createApp({ wordGenerator: async () => validWords });
    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  });

  it('responde health check com status 200', async () => {
    const response = await fetch(`${baseUrl}/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'ok' });
  });

  it('disponibiliza a especificação OpenAPI no Swagger UI', async () => {
    const response = await fetch(`${baseUrl}/api-docs/swagger.json`);
    assert.equal(response.status, 200);
    const specification = await response.json();
    assert.ok(specification.paths['/ask']);
    assert.equal(specification.paths['/ask'].get.parameters[0].schema.maximum, 10);
  });

  it('retorna array direto com palavras e CORS para o front local', async () => {
    const response = await fetch(`${baseUrl}/ask?quantidade=2`, {
      headers: { Origin: 'http://localhost:4200' },
    });

    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /application\/json/);
    assert.equal(
      response.headers.get('access-control-allow-origin'),
      'http://localhost:4200',
    );
    assert.deepEqual(await response.json(), validWords);
  });

  it('rejeita quantidade ausente, fora do intervalo ou não inteira', async () => {
    for (const query of ['', '?quantidade=1', '?quantidade=11', '?quantidade=2.5', '?quantidade=abc']) {
      const response = await fetch(`${baseUrl}/ask${query}`);
      assert.equal(response.status, 400);
      assert.equal(typeof (await response.json()).error, 'string');
    }
  });

  it('aceita o limite de 10 palavras', async () => {
    let receivedQuantity;
    const app = createApp({
      wordGenerator: async (quantity) => {
        receivedQuantity = quantity;
        return Array.from({ length: quantity }, (_, index) => ({
          word: `word${index}`,
          description: `Descrição ${index}.`,
          useCase: `I use word${index}.`,
        }));
      },
    });
    const temporaryServer = app.listen(0);
    await new Promise((resolve) => temporaryServer.once('listening', resolve));

    try {
      const response = await fetch(
        `http://127.0.0.1:${temporaryServer.address().port}/ask?quantidade=10`,
      );
      assert.equal(response.status, 200);
      assert.equal(receivedQuantity, 10);
      assert.equal((await response.json()).length, 10);
    } finally {
      await new Promise((resolve, reject) => {
        temporaryServer.close((error) => (error ? reject(error) : resolve()));
      });
    }
  });

  it('retorna erros de geração no formato de contrato', async () => {
    const app = createApp({
      wordGenerator: async () => {
        throw new WordGenerationError('Limite de pedidos atingido.', 429);
      },
    });
    const temporaryServer = app.listen(0);
    await new Promise((resolve) => temporaryServer.once('listening', resolve));

    try {
      const response = await fetch(
        `http://127.0.0.1:${temporaryServer.address().port}/ask?quantidade=2`,
      );
      assert.equal(response.status, 429);
      assert.equal(typeof (await response.json()).error, 'string');
    } finally {
      await new Promise((resolve, reject) => {
        temporaryServer.close((error) => (error ? reject(error) : resolve()));
      });
    }
  });
});
