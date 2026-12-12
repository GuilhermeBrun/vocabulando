import { MOCK_WORDS } from '../words/mock-words';
import { Word } from '../words/word.model';
import { buildQuiz, isCorrect } from './quiz';

/** `random` perto de 1 mantém a ordem original nos embaralhamentos. */
const keepOrder = () => 0.999;

const word = (en: string, pt: string, useCase = `I like ${en}.`): Word => ({
  word: en,
  translation: pt,
  description: `${pt}.`,
  useCase,
});

const LEVEL = [word('curious', 'curioso'), word('borrow', 'pegar emprestado')];

describe('buildQuiz', () => {
  it('faz uma pergunta por palavra, alternando significado e frase com lacuna', () => {
    const [first, second] = buildQuiz(LEVEL, [], keepOrder);

    expect(first.kind).toBe('meaning');
    expect(first.kind === 'meaning' && first.meaning).toBe('curioso');
    expect(second.kind).toBe('sentence');
    expect(
      second.kind === 'sentence' && second.sentence.filter((p) => p.match).map((p) => p.text),
    ).toEqual(['borrow']);
  });

  it('usa primeiro as palavras estudadas como alternativas erradas, depois o banco local', () => {
    const studied = [word('brave', 'corajoso')];
    const [question] = buildQuiz(LEVEL, studied, keepOrder, MOCK_WORDS);

    expect(question.options).toHaveLength(4);
    expect(question.options).toContain('curious');
    expect(question.options.slice(0, 3)).toEqual(['curious', 'borrow', 'brave']);
    expect(new Set(question.options).size).toBe(4);
  });

  it('não repete a resposta nem usa alternativa com o mesmo significado', () => {
    const twin = word('inquisitive', 'curioso');
    const [question] = buildQuiz(LEVEL, [twin], keepOrder);

    expect(question.options).toEqual(['curious', 'borrow']);
  });

  it('sem a palavra na frase de exemplo, pergunta pelo significado', () => {
    const odd = [word('curious', 'curioso'), word('borrow', 'pegar emprestado', 'Lend me that.')];

    expect(buildQuiz(odd, [], keepOrder)[1].kind).toBe('meaning');
  });

  it('confere a resposta sem diferenciar maiúsculas', () => {
    const [question] = buildQuiz(LEVEL, [], keepOrder);

    expect(isCorrect(question, ' Curious')).toBe(true);
    expect(isCorrect(question, 'borrow')).toBe(false);
  });
});
