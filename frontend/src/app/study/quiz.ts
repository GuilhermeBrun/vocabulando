import { meaningOf } from '../game/memory-deck';
import { TextPart, highlightWord } from '../words/highlight-word';
import { Word } from '../words/word.model';

/** Quantas alternativas cada pergunta tem, no máximo. */
const OPTION_COUNT = 4;

/**
 * Pergunta do quiz rápido. Duas formas, alternadas:
 * - `meaning`: mostra o significado e pede a palavra em inglês;
 * - `sentence`: mostra a frase de exemplo com uma lacuna no lugar da palavra.
 */
export type QuizQuestion =
  | {
      readonly kind: 'meaning';
      readonly answer: Word;
      readonly meaning: string;
      readonly options: readonly string[];
    }
  | {
      readonly kind: 'sentence';
      readonly answer: Word;
      /** Frase em trechos; os trechos com `match` viram a lacuna. */
      readonly sentence: readonly TextPart[];
      readonly options: readonly string[];
    };

/**
 * Monta uma pergunta por palavra do nível, em ordem embaralhada.
 * As alternativas erradas vêm primeiro das outras palavras do nível e do `pool` (palavras já
 * estudadas); só se faltar alternativa entram as do `fallback`.
 */
export function buildQuiz(
  words: readonly Word[],
  pool: readonly Word[],
  random: () => number,
  fallback: readonly Word[] = [],
): QuizQuestion[] {
  const studied = uniqueWords([...words, ...pool]);
  const extra = fallback.filter((w) => !studied.some((s) => keyOf(s.word) === keyOf(w.word)));
  return shuffled(words, random).map((answer, i) => {
    const options = optionsFor(answer, studied, extra, random);
    const sentence = highlightWord(answer.useCase, answer.word);
    if (i % 2 === 1 && sentence.some((part) => part.match)) {
      return { kind: 'sentence', answer, sentence, options };
    }
    return { kind: 'meaning', answer, meaning: meaningOf(answer), options };
  });
}

export function isCorrect(question: QuizQuestion, option: string): boolean {
  return keyOf(option) === keyOf(question.answer.word);
}

function optionsFor(
  answer: Word,
  studied: readonly Word[],
  extra: readonly Word[],
  random: () => number,
): string[] {
  const meaning = keyOf(meaningOf(answer));
  const usable = (w: Word) =>
    keyOf(w.word) !== keyOf(answer.word) && keyOf(meaningOf(w)) !== meaning;
  const distractors = [
    ...shuffled(studied.filter(usable), random),
    ...shuffled(extra.filter(usable), random),
  ]
    .slice(0, OPTION_COUNT - 1)
    .map((w) => w.word);
  return shuffled([answer.word, ...distractors], random);
}

function uniqueWords(words: readonly Word[]): Word[] {
  const seen = new Set<string>();
  return words.filter((w) => {
    const key = keyOf(w.word);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function keyOf(text: string): string {
  return text.trim().toLowerCase();
}
