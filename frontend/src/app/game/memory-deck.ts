import { InjectionToken } from '@angular/core';

import { Word } from '../words/word.model';

/** Fonte de aleatoriedade do embaralhamento. Os testes trocam por uma função fixa. */
export const DECK_RANDOM = new InjectionToken<() => number>('DECK_RANDOM', {
  factory: () => Math.random,
});

export interface MemoryCard {
  readonly id: number;
  /** Índice da palavra no lote: a carta da palavra e a do significado têm o mesmo `pairId`. */
  readonly pairId: number;
  readonly kind: 'word' | 'meaning';
  readonly text: string;
}

export interface MemoryGameState {
  readonly cards: readonly MemoryCard[];
  /** Cartas viradas para cima que ainda não formaram par (no máximo 2). */
  readonly faceUp: readonly number[];
  readonly matchedPairs: readonly number[];
  /** Cada tentativa de par (duas cartas viradas) conta uma jogada. */
  readonly moves: number;
  readonly startedAt: number | null;
  readonly finishedAt: number | null;
  /** Cartas que já ficaram para cima alguma vez. */
  readonly seen: readonly number[];
  /** Pares errados em que o jogador já tinha visto a carta certa ou a carta que virou. */
  readonly memoryErrors: number;
  /** Pares certos seguidos, sem erro no meio. */
  readonly streak: number;
}

export type Stars = 1 | 2 | 3;

/**
 * Estrelas do nível. Só contam os erros de memória: errar uma carta nunca vista é sorte, não
 * esquecimento. 3 estrelas sem erro; 2 com até metade dos pares em erros; 1 acima disso.
 */
export function starsFor(pairs: number, memoryErrors: number): Stars {
  if (memoryErrors === 0) {
    return 3;
  }
  return memoryErrors <= Math.ceil(pairs / 2) ? 2 : 1;
}

/** Texto da carta em português: a tradução curta ou, sem ela, a explicação. */
export function meaningOf(word: Word): string {
  return word.translation ?? word.description;
}

/** Monta o baralho: para cada palavra, uma carta com a palavra e outra com o significado. */
export function createDeck(
  words: readonly Word[],
  random: () => number = Math.random,
): MemoryCard[] {
  const cards = words.flatMap((word, pairId) => [
    { pairId, kind: 'word' as const, text: word.word },
    { pairId, kind: 'meaning' as const, text: meaningOf(word) },
  ]);

  // Fisher-Yates.
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards.map((card, id) => ({ ...card, id }));
}

/**
 * Escolhe as palavras do nível, sem palavras nem significados repetidos.
 * Devolve `null` se o lote não tiver palavras suficientes.
 */
export function pickWords(words: readonly Word[], count: number): Word[] | null {
  const seenWords = new Set<string>();
  const seenMeanings = new Set<string>();
  const picked: Word[] = [];
  for (const word of words) {
    const key = word.word.toLowerCase();
    const meaning = meaningOf(word).toLowerCase();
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
  const first = state.cards.find((c) => c.id === faceUp[0])!;
  if (first.pairId !== card.pairId) {
    const partner = state.cards.find((c) => c.pairId === first.pairId && c.id !== first.id)!;
    const forgot = seenBefore || state.seen.includes(partner.id);
    return {
      ...state,
      startedAt,
      faceUp,
      moves,
      seen,
      streak: 0,
      memoryErrors: state.memoryErrors + (forgot ? 1 : 0),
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

/** Fecha as duas cartas erradas, se ainda forem as mesmas que estavam abertas. */
export function hideMismatch(state: MemoryGameState, pending: readonly number[]): MemoryGameState {
  const same =
    state.faceUp.length === pending.length && state.faceUp.every((id, i) => id === pending[i]);
  return same ? { ...state, faceUp: [] } : state;
}

/** Duas cartas para cima sempre são um erro: um par certo sai de `faceUp` na hora. */
export function isMismatch(state: MemoryGameState): boolean {
  return state.faceUp.length === 2;
}

export function elapsedMs(state: MemoryGameState, now: number): number {
  if (state.startedAt === null) {
    return 0;
  }
  return (state.finishedAt ?? now) - state.startedAt;
}
