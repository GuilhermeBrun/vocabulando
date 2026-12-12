import { Word } from '../../data-access/words/word.types';
import { MemoryGameState } from './memory-deck.types';
import {
  cardStatus,
  createDeck,
  elapsedMs,
  flipCard,
  hideMismatch,
  isMismatch,
  newGame,
  pickWords,
  starsFor,
} from './memory-deck.utils';

const WORDS: Word[] = [
  { word: 'curious', description: 'curioso', useCase: 'She is curious.' },
  { word: 'borrow', description: 'pegar emprestado', useCase: 'Can I borrow it?' },
];

/** `random` perto de 1 mantém a ordem: palavra 0, significado 0, palavra 1, significado 1. */
const keepOrder = () => 0.999;

function game(): MemoryGameState {
  return newGame(createDeck(WORDS, keepOrder));
}

describe('createDeck', () => {
  it('cria uma carta de palavra e uma de significado para cada palavra', () => {
    expect(createDeck(WORDS, keepOrder)).toEqual([
      { id: 0, pairId: 0, kind: 'word', text: 'curious' },
      { id: 1, pairId: 0, kind: 'meaning', text: 'curioso' },
      { id: 2, pairId: 1, kind: 'word', text: 'borrow' },
      { id: 3, pairId: 1, kind: 'meaning', text: 'pegar emprestado' },
    ]);
  });

  it('embaralha as cartas e renumera os ids pela posição', () => {
    const deck = createDeck(WORDS, () => 0);

    expect(deck.map((c) => c.text)).not.toEqual([
      'curious',
      'curioso',
      'borrow',
      'pegar emprestado',
    ]);
    expect(deck.map((c) => c.id)).toEqual([0, 1, 2, 3]);
    expect(deck.map((c) => c.text).sort()).toEqual(
      ['borrow', 'curioso', 'curious', 'pegar emprestado'].sort(),
    );
  });
});

describe('createDeck com tradução', () => {
  it('a carta em português usa a tradução curta quando a API manda', () => {
    const deck = createDeck(
      [{ word: 'curious', translation: 'curioso', description: 'Explicação longa.', useCase: 'x' }],
      keepOrder,
    );

    expect(deck.map((c) => c.text)).toEqual(['curious', 'curioso']);
  });
});

describe('pickWords', () => {
  it('pega as primeiras palavras sem repetir palavra nem significado', () => {
    const words: Word[] = [
      WORDS[0],
      { word: 'Curious', description: 'outra', useCase: 'x' },
      { word: 'nosy', description: 'Curioso', useCase: 'x' },
      WORDS[1],
    ];

    expect(pickWords(words, 2)).toEqual(WORDS);
  });

  it('compara pela tradução quando ela existe', () => {
    const words: Word[] = [
      { word: 'big', translation: 'grande', description: 'de tamanho grande', useCase: 'x' },
      { word: 'large', translation: 'Grande', description: 'amplo', useCase: 'x' },
      { word: 'small', translation: 'pequeno', description: 'de tamanho pequeno', useCase: 'x' },
    ];

    expect(pickWords(words, 2)!.map((w) => w.word)).toEqual(['big', 'small']);
  });

  it('devolve null quando faltam palavras para o nível', () => {
    expect(pickWords(WORDS, 3)).toBeNull();
  });
});

describe('flipCard', () => {
  it('a primeira carta começa o tempo', () => {
    const state = flipCard(game(), 0, 1_000);

    expect(state.faceUp).toEqual([0]);
    expect(state.startedAt).toBe(1_000);
    expect(state.moves).toBe(0);
  });

  it('palavra e significado certos viram par e contam uma jogada', () => {
    const state = flipCard(flipCard(game(), 0, 1_000), 1, 2_000);

    expect(state.matchedPairs).toEqual([0]);
    expect(state.faceUp).toEqual([]);
    expect(state.moves).toBe(1);
    expect(state.finishedAt).toBeNull();
  });

  it('par errado fica aberto até fechar', () => {
    const state = flipCard(flipCard(game(), 0, 1_000), 2, 2_000);

    expect(isMismatch(state)).toBe(true);
    expect(state.faceUp).toEqual([0, 2]);
    expect(state.moves).toBe(1);
    expect(hideMismatch(state, [0, 2]).faceUp).toEqual([]);
  });

  it('virar uma terceira carta fecha o par errado na hora', () => {
    const wrong = flipCard(flipCard(game(), 0, 1_000), 2, 2_000);
    const state = flipCard(wrong, 3, 3_000);

    expect(state.faceUp).toEqual([3]);
    // O fechamento atrasado do par antigo não mexe na carta nova.
    expect(hideMismatch(state, [0, 2]).faceUp).toEqual([3]);
  });

  it('ignora a mesma carta, carta já pareada e id inexistente', () => {
    const one = flipCard(game(), 0, 1_000);
    expect(flipCard(one, 0, 1_500)).toBe(one);

    const matched = flipCard(one, 1, 2_000);
    expect(flipCard(matched, 1, 2_500)).toBe(matched);
    expect(flipCard(matched, 99, 2_500)).toBe(matched);
  });

  it('o último par termina o nível e trava o tabuleiro', () => {
    let state = game();
    for (const [id, now] of [
      [0, 1_000],
      [1, 2_000],
      [3, 3_000],
      [2, 4_500],
    ]) {
      state = flipCard(state, id, now);
    }

    expect(state.matchedPairs).toEqual([0, 1]);
    expect(state.finishedAt).toBe(4_500);
    expect(elapsedMs(state, 99_000)).toBe(3_500);
    expect(flipCard(state, 0, 5_000)).toBe(state);
  });
});

describe('erros de memória e sequência', () => {
  /** Vira as cartas em ordem, fechando o par errado antes de seguir. */
  function playFrom(start: MemoryGameState, ids: number[]): MemoryGameState {
    return ids.reduce(
      (state, id) =>
        flipCard(isMismatch(state) ? hideMismatch(state, state.faceUp) : state, id, 1_000),
      start,
    );
  }
  const play = (...ids: number[]) => playFrom(game(), ids);

  it('errar cartas nunca vistas não conta como erro de memória', () => {
    const state = play(0, 2);

    expect(isMismatch(state)).toBe(true);
    expect(state.memoryErrors).toBe(0);
    expect(state.seen).toEqual([0, 2]);
  });

  it('conta erro quando a carta certa já tinha sido vista', () => {
    // 0 (curious) e 2 já vistos; depois 1 (curioso) com 3, em vez de 1 com 0.
    expect(play(0, 2, 1, 3).memoryErrors).toBe(1);
  });

  it('conta erro quando a carta virada já era conhecida', () => {
    // 0 e 2 vistos; depois 3 (nova) com 0 (já vista e de outro par).
    expect(play(0, 2, 3, 0).memoryErrors).toBe(1);
  });

  it('pares certos seguidos aumentam a sequência; um erro zera', () => {
    expect(play(0, 1).streak).toBe(1);
    expect(play(0, 1, 2, 3).streak).toBe(2);
    expect(play(0, 2, 0, 1).streak).toBe(1);

    // Com 3 pares: acerta o primeiro e erra em seguida (cartas 2 e 4 são de pares diferentes).
    const threePairs = newGame(
      createDeck(
        [...WORDS, { word: 'brave', description: 'corajoso', useCase: 'Be brave.' }],
        keepOrder,
      ),
    );
    expect(playFrom(threePairs, [0, 1]).streak).toBe(1);
    expect(playFrom(threePairs, [0, 1, 2, 4]).streak).toBe(0);
  });
});

describe('starsFor', () => {
  it('3 estrelas sem erro, 2 até metade dos pares, 1 acima disso', () => {
    expect(starsFor(2, 0)).toBe(3);
    expect(starsFor(2, 1)).toBe(2);
    expect(starsFor(2, 2)).toBe(1);
    expect(starsFor(5, 3)).toBe(2);
    expect(starsFor(5, 4)).toBe(1);
  });
});

describe('elapsedMs', () => {
  it('é zero antes da primeira carta e corre até o fim', () => {
    expect(elapsedMs(game(), 5_000)).toBe(0);
    expect(elapsedMs(flipCard(game(), 0, 1_000), 3_250)).toBe(2_250);
  });
});

describe('cardStatus', () => {
  it('diz se a carta está para baixo, para cima, no par certo ou no par errado', () => {
    const start = game();
    const [word0, meaning0, word1] = start.cards;
    expect(cardStatus(start, word0)).toBe('down');

    const oneUp = flipCard(start, word0.id, 0);
    expect(cardStatus(oneUp, word0)).toBe('up');

    const wrong = flipCard(oneUp, word1.id, 1);
    expect(cardStatus(wrong, word0)).toBe('wrong');

    const matched = flipCard(oneUp, meaning0.id, 1);
    expect(cardStatus(matched, word0)).toBe('matched');
  });
});
