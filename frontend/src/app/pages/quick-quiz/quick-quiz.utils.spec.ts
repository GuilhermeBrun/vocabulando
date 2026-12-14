import { Word } from '@shared/data-access';

import { buildQuiz, isCorrect, optionState } from './quick-quiz.utils';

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

  it('usa as outras palavras do nível e as estudadas como alternativas erradas, até 4', () => {
    const studied = [word('brave', 'corajoso'), word('happy', 'feliz'), word('quiet', 'quieto')];
    const [question] = buildQuiz(LEVEL, studied, keepOrder);

    expect(question.options).toEqual(['curious', 'borrow', 'brave', 'happy']);
  });

  it('com poucas palavras, mostra só as alternativas que existem', () => {
    const [question] = buildQuiz(LEVEL, [], keepOrder);

    expect(question.options).toEqual(['curious', 'borrow']);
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

describe('optionState', () => {
  const [question] = buildQuiz(
    [word('curious', 'curioso')],
    [word('borrow', 'pegar emprestado'), word('brave', 'corajoso'), word('happy', 'feliz')],
    keepOrder,
  );
  const right = question.answer.word;
  const wrong = question.options.find((option) => option !== right) ?? '';
  const other = question.options.find((option) => option !== right && option !== wrong) ?? '';

  it('antes da resposta, todas as alternativas ficam abertas', () => {
    expect(optionState(question, right, null)).toBe('open');
  });

  it('depois da resposta, marca a certa, a escolhida errada e apaga as outras', () => {
    expect(optionState(question, right, wrong)).toBe('right');
    expect(optionState(question, wrong, wrong)).toBe('wrong');
    expect(optionState(question, other, wrong)).toBe('other');
  });
});
