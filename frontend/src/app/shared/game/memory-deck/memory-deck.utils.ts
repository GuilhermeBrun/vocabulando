import { Word } from '../../data-access/words/word.types';
import { secureRandom, shuffle, wordKey } from '../../utils';
import { CardStatus, MemoryCard, MemoryGameState, Stars } from './memory-deck.types';

/**
 * Estrelas do nível. Só contam os erros de memória: errar uma carta nunca vista é sorte, não
 * esquecimento.
 * @param pairs Pares do nível.
 * @param memoryErrors Erros com carta já vista.
 * @returns 3 estrelas sem erro; 2 com até metade dos pares em erros; 1 acima disso.
 */
export function starsFor(pairs: number, memoryErrors: number): Stars {
  if (memoryErrors === 0) {
    return 3;
  }
  return memoryErrors <= Math.ceil(pairs / 2) ? 2 : 1;
}

/**
 * Texto da carta em português.
 * @param word Palavra do lote.
 * @returns A tradução curta ou, sem ela, a explicação.
 */
export function meaningOf(word: Word): string {
  return word.translation ?? word.description;
}

/**
 * Monta o baralho: para cada palavra, uma carta com a palavra e outra com o significado.
 * @param words Palavras do nível.
 * @param random Fonte de aleatoriedade do embaralhamento.
 * @returns As cartas embaralhadas, com `id` igual à posição na mesa.
 */
export function createDeck(
  words: readonly Word[],
  random: () => number = secureRandom,
): MemoryCard[] {
  const cards = words.flatMap((word, pairId) => [
    { pairId, kind: 'word' as const, text: word.word },
    { pairId, kind: 'meaning' as const, text: meaningOf(word) },
  ]);
  return shuffle(cards, random).map((card, id) => ({ ...card, id }));
}

/**
 * Escolhe as palavras do nível, sem palavras nem significados repetidos.
 * @param words Lote recebido da API.
 * @param count Quantidade de palavras do nível.
 * @returns As primeiras `count` palavras distintas, ou `null` se o lote não tiver o bastante.
 */
export function pickWords(words: readonly Word[], count: number): Word[] | null {
  const seenWords = new Set<string>();
  const seenMeanings = new Set<string>();
  const picked: Word[] = [];
  for (const word of words) {
    const key = wordKey(word.word);
    const meaning = wordKey(meaningOf(word));
    if (seenWords.has(key) || seenMeanings.has(meaning)) {
      continue;
    }
    seenWords.add(key);
    seenMeanings.add(meaning);
    picked.push(word);
    if (picked.length === count) {
      return picked;
    }
  }
  return null;
}

/**
 * Estado inicial de uma partida.
 * @param cards Cartas já embaralhadas.
 * @returns A partida sem cartas viradas, sem jogadas e sem tempo correndo.
 */
export function newGame(cards: readonly MemoryCard[]): MemoryGameState {
  return {
    cards,
    faceUp: [],
    matchedPairs: [],
    moves: 0,
    startedAt: null,
    finishedAt: null,
    seen: [],
    memoryErrors: 0,
    streak: 0,
  };
}

/**
 * Vira uma carta. O tempo começa na primeira carta virada.
 * Com duas cartas erradas para cima, virar uma terceira fecha as duas na hora.
 * @param state Partida atual.
 * @param cardId Carta clicada.
 * @param now Momento do clique, em ms.
 * @returns A partida depois da jogada; a mesma referência quando o clique não muda nada.
 */
export function flipCard(state: MemoryGameState, cardId: number, now: number): MemoryGameState {
  const card = state.cards.find((c) => c.id === cardId);
  if (
    !card ||
    state.finishedAt !== null ||
    state.faceUp.includes(cardId) ||
    state.matchedPairs.includes(card.pairId)
  ) {
    return state;
  }

  const startedAt = state.startedAt ?? now;
  const seenBefore = state.seen.includes(cardId);
  const seen = seenBefore ? state.seen : [...state.seen, cardId];
  const faceUp = state.faceUp.length >= 2 ? [cardId] : [...state.faceUp, cardId];
  if (faceUp.length < 2) {
    return { ...state, startedAt, faceUp, seen };
  }

  const moves = state.moves + 1;
  const firstId = faceUp[0];
  const firstPairId = state.cards.find((c) => c.id === firstId)?.pairId;
  if (firstPairId !== card.pairId) {
    const partnerSeen = state.cards.some(
      (c) => c.pairId === firstPairId && c.id !== firstId && state.seen.includes(c.id),
    );
    return {
      ...state,
      startedAt,
      faceUp,
      moves,
      seen,
      streak: 0,
      memoryErrors: state.memoryErrors + (seenBefore || partnerSeen ? 1 : 0),
    };
  }

  const matchedPairs = [...state.matchedPairs, card.pairId];
  const finished = matchedPairs.length * 2 === state.cards.length;
  return {
    ...state,
    startedAt,
    faceUp: [],
    moves,
    seen,
    streak: state.streak + 1,
    matchedPairs,
    finishedAt: finished ? now : null,
  };
}

/**
 * Fecha as duas cartas erradas, se ainda forem as mesmas que estavam abertas.
 * @param state Partida atual.
 * @param pending Cartas abertas no momento do erro.
 * @returns A partida com as cartas fechadas, ou a mesma partida se o jogador já virou outra.
 */
export function hideMismatch(state: MemoryGameState, pending: readonly number[]): MemoryGameState {
  const same =
    state.faceUp.length === pending.length && state.faceUp.every((id, i) => id === pending[i]);
  return same ? { ...state, faceUp: [] } : state;
}

/**
 * Duas cartas para cima sempre são um erro: um par certo sai de `faceUp` na hora.
 * @param state Partida atual.
 * @returns `true` quando há um par errado aberto.
 */
export function isMismatch(state: MemoryGameState): boolean {
  return state.faceUp.length === 2;
}

/**
 * Estado visual de uma carta, usado nas animações e no nome acessível.
 * @param state Partida atual.
 * @param card Carta da mesa.
 * @returns `matched`, `wrong`, `up` ou `down`.
 */
export function cardStatus(state: MemoryGameState, card: MemoryCard): CardStatus {
  if (state.matchedPairs.includes(card.pairId)) {
    return 'matched';
  }
  if (!state.faceUp.includes(card.id)) {
    return 'down';
  }
  return isMismatch(state) ? 'wrong' : 'up';
}

/**
 * Tempo de jogo.
 * @param state Partida atual.
 * @param now Momento atual, em ms.
 * @returns Zero antes da primeira carta; depois, o tempo até agora ou até o fim do nível.
 */
export function elapsedMs(state: MemoryGameState, now: number): number {
  if (state.startedAt === null) {
    return 0;
  }
  return (state.finishedAt ?? now) - state.startedAt;
}
