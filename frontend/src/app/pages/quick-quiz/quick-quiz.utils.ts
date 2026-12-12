import { Word } from '@shared/data-access';
import { meaningOf } from '@shared/game';
import { highlightWord, shuffle, wordKey } from '@shared/utils';

import { OPTION_COUNT } from './quick-quiz.constants';
import { OptionState, QuizQuestion } from './quick-quiz.types';

/**
 * Monta uma pergunta por palavra do nível, em ordem embaralhada. As alternativas erradas vêm
 * primeiro das outras palavras do nível e do `pool` (palavras já estudadas); só se faltar
 * alternativa entram as do `fallback`.
 * @param words Palavras do nível.
 * @param pool Palavras já estudadas (caderno).
 * @param random Fonte de aleatoriedade.
 * @param fallback Palavras de reserva para completar as alternativas.
 * @returns As perguntas, alternando significado e frase com lacuna.
 */
export function buildQuiz(
  words: readonly Word[],
  pool: readonly Word[],
  random: () => number,
  fallback: readonly Word[] = [],
): QuizQuestion[] {
  const studied = uniqueWords([...words, ...pool]);
  const extra = fallback.filter((w) => !studied.some((s) => wordKey(s.word) === wordKey(w.word)));
  return shuffle(words, random).map((answer, i) => {
    const options = optionsFor(answer, studied, extra, random);
    const sentence = highlightWord(answer.useCase, answer.word);
    if (i % 2 === 1 && sentence.some((part) => part.match)) {
      return { kind: 'sentence', answer, sentence, options };
    }
    return { kind: 'meaning', answer, meaning: meaningOf(answer), options };
  });
}

/**
 * Confere a resposta.
 * @param question Pergunta atual.
 * @param option Alternativa escolhida.
 * @returns `true` quando a alternativa é a palavra da pergunta.
 */
export function isCorrect(question: QuizQuestion, option: string): boolean {
  return wordKey(option) === wordKey(question.answer.word);
}

/**
 * Situação de uma alternativa: aberta antes da resposta; depois, certa, errada (a escolhida) ou
 * apagada (as outras).
 * @param question Pergunta atual.
 * @param option Alternativa.
 * @param chosen Alternativa escolhida, ou `null` antes da resposta.
 * @returns A situação para a tela.
 */
export function optionState(
  question: QuizQuestion,
  option: string,
  chosen: string | null,
): OptionState {
  if (chosen === null) {
    return 'open';
  }
  if (isCorrect(question, option)) {
    return 'right';
  }
  return option === chosen ? 'wrong' : 'other';
}

function optionsFor(
  answer: Word,
  studied: readonly Word[],
  extra: readonly Word[],
  random: () => number,
): string[] {
  const meaning = wordKey(meaningOf(answer));
  const usable = (w: Word): boolean =>
    wordKey(w.word) !== wordKey(answer.word) && wordKey(meaningOf(w)) !== meaning;
  const distractors = [
    ...shuffle(studied.filter(usable), random),
    ...shuffle(extra.filter(usable), random),
  ]
    .slice(0, OPTION_COUNT - 1)
    .map((w) => w.word);
  return shuffle([answer.word, ...distractors], random);
}

function uniqueWords(words: readonly Word[]): Word[] {
  const seen = new Set<string>();
  return words.filter((w) => {
    const key = wordKey(w.word);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}
