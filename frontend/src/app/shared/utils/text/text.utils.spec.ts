import { highlightWord, normalizeText, wordKey } from './text.utils';

describe('highlightWord', () => {
  it('marca a palavra dentro da frase', () => {
    expect(highlightWord('She is curious about other cultures.', 'curious')).toEqual([
      { text: 'She is ', match: false },
      { text: 'curious', match: true },
      { text: ' about other cultures.', match: false },
    ]);
  });

  it('ignora maiúsculas e aceita sufixos simples', () => {
    expect(highlightWord('Borrowed books must return. I borrow often.', 'borrow')).toEqual([
      { text: 'Borrowed', match: true },
      { text: ' books must return. I ', match: false },
      { text: 'borrow', match: true },
      { text: ' often.', match: false },
    ]);
  });

  it('marca expressões com mais de uma palavra', () => {
    const parts = highlightWord('Please look  up the word.', 'look up');

    expect(parts.filter((part) => part.match).map((part) => part.text)).toEqual(['look  up']);
  });

  it('não marca a palavra no meio de outra', () => {
    expect(highlightWord('The scar healed.', 'car')).toEqual([
      { text: 'The scar healed.', match: false },
    ]);
  });

  it('trata caracteres especiais da palavra como texto', () => {
    const parts = highlightWord('Use C++ (or not).', '(or');

    expect(parts.map((part) => part.text).join('')).toBe('Use C++ (or not).');
  });

  it('devolve a frase inteira quando a palavra não aparece', () => {
    expect(highlightWord('I went home.', 'go')).toEqual([{ text: 'I went home.', match: false }]);
  });

  it('devolve a frase inteira quando a palavra está vazia', () => {
    expect(highlightWord('I went home.', '  ')).toEqual([{ text: 'I went home.', match: false }]);
  });
});

describe('wordKey', () => {
  it('compara palavras sem espaços nas pontas e sem maiúsculas', () => {
    expect(wordKey('  Figure Out ')).toBe('figure out');
  });
});

describe('normalizeText', () => {
  it('tira acentos e maiúsculas para a busca', () => {
    expect(normalizeText(' Café com AÇÚCAR ')).toBe('cafe com acucar');
  });
});
