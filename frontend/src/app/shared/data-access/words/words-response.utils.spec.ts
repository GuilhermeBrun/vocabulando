import mockResponse from '../../../../../../backend/mock/ask.json';
import { InvalidWordsResponseError, parseWordsResponse } from './words-response.utils';

describe('parseWordsResponse', () => {
  it('lê o formato da API própria (backend/mock/ask.json), com tradução', () => {
    const words = parseWordsResponse(mockResponse);

    expect(words).toHaveLength(mockResponse.length);
    expect(words[0]).toEqual({
      word: 'curious',
      translation: 'curioso',
      description: 'Curioso; interessado em aprender ou descobrir algo.',
      useCase: 'She is curious about other cultures.',
    });
  });

  it('lê o BFF da aula, que não manda tradução', () => {
    const words = parseWordsResponse([
      { word: 'borrow', description: 'pegar emprestado', useCase: 'Can I borrow your pen?' },
    ]);

    expect(words).toEqual([
      { word: 'borrow', description: 'pegar emprestado', useCase: 'Can I borrow your pen?' },
    ]);
  });

  it('apara espaços, descarta itens incompletos e ignora campos extras', () => {
    const words = parseWordsResponse([
      {
        word: '  reliable ',
        translation: ' confiável ',
        description: ' em que se pode confiar ',
        useCase: ' A reliable source. ',
        id: 7,
      },
      { word: 'empty', description: '   ', useCase: 'x' },
      { word: 'blank', translation: '  ', description: 'vazio', useCase: 'x' },
      { word: 'missing' },
      'texto solto',
    ]);

    expect(words).toEqual([
      {
        word: 'reliable',
        translation: 'confiável',
        description: 'em que se pode confiar',
        useCase: 'A reliable source.',
      },
      { word: 'blank', description: 'vazio', useCase: 'x' },
    ]);
  });

  it('aceita lista vazia (a tela avisa que faltaram palavras)', () => {
    expect(parseWordsResponse([])).toEqual([]);
  });

  it.each([
    ['null', null],
    ['texto', 'oi'],
    ['objeto', { word: 'x', description: 'y', useCase: 'z' }],
    ['envelope { data }', { data: [{ word: 'x', description: 'y', useCase: 'z' }] }],
  ])('rejeita resposta que não é array: %s', (_label, body) => {
    expect(() => parseWordsResponse(body)).toThrow(InvalidWordsResponseError);
  });

  it('rejeita lista em que nenhum item é válido', () => {
    expect(() => parseWordsResponse([{ word: 'x' }, { foo: 'bar' }])).toThrow(
      InvalidWordsResponseError,
    );
  });
});
