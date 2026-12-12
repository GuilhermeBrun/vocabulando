import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Provider } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import mockResponse from '../../../backend/mock/ask.json';
import { App, FinishedScreen, SLOW_REQUEST_MS, Screen, pageTurn } from './app';
import { SOUND_STORAGE_KEY } from './audio/game-sound';
import { Pronunciation } from './audio/pronunciation';
import { GAME_TIMING } from './game/game-board';
import { LevelResult, PROGRESS_STORAGE_KEY } from './game/game-progress';
import { LEVELS } from './game/levels';
import { DECK_RANDOM } from './game/memory-deck';
import { THEME_STORAGE_KEY } from './theme/color-theme';
import { MockWordsApi } from './words/mock-words-api';
import { NOTEBOOK_STORAGE_KEY } from './words/word-notebook';
import { WORDS_URL, WordsApi } from './words/words-api';

/** Com o embaralhamento fixo, as cartas ficam: palavra 0, significado 0, palavra 1, significado 1… */
const keepOrder = () => 0.999;

describe('App (jogo da memória)', () => {
  let fixture: ComponentFixture<App>;
  let http: HttpTestingController;
  let page: HTMLElement;

  async function setup(extraProviders: Provider[] = []) {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: DECK_RANDOM, useValue: keepOrder },
        { provide: GAME_TIMING, useValue: { mismatchMs: 1, finishMs: 1 } },
        ...extraProviders,
      ],
    });
    fixture = TestBed.createComponent(App);
    http = TestBed.inject(HttpTestingController);
    page = fixture.nativeElement;
    await fixture.whenStable();
  }

  beforeEach(() => localStorage.clear());

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  function button(label: string): HTMLButtonElement {
    const found = [...page.querySelectorAll('button')].find((b) => b.textContent!.includes(label));
    if (!found) {
      throw new Error(`Botão "${label}" não encontrado`);
    }
    return found;
  }

  /** Clica num botão que dispara GET /ask (a requisição pendente impede o whenStable). */
  function clickAndRequest(label: string) {
    button(label).click();
    TestBed.tick();
  }

  /** Responde o GET /ask?quantidade=N pendente (N = pares do nível). */
  async function answer(body: object, { quantidade = 2, status = 200, statusText = 'OK' } = {}) {
    http
      .expectOne(
        (req) => req.url === WORDS_URL && req.params.get('quantidade') === String(quantidade),
      )
      .flush(body, { status, statusText });
    await fixture.whenStable();
  }

  async function click(label: string) {
    button(label).click();
    await fixture.whenStable();
  }

  function cards(): HTMLButtonElement[] {
    return [...page.querySelectorAll<HTMLButtonElement>('button[data-card]')];
  }

  async function flip(...positions: number[]) {
    for (const position of positions) {
      cards()[position].click();
      await fixture.whenStable();
    }
  }

  /** Espera os timers curtos de GAME_TIMING (par errado e fim do nível). */
  async function waitTimers() {
    await new Promise((resolve) => setTimeout(resolve, 10));
    await fixture.whenStable();
  }

  function stat(label: string): string {
    const term = [...page.querySelectorAll('dt')].find((dt) => dt.textContent!.trim() === label);
    return term!.nextElementSibling!.textContent!.trim();
  }

  /** Pula o estudo e abre o tabuleiro com as palavras estudadas. */
  async function startGame() {
    await click('Começar o jogo');
  }

  function face(side: 'front' | 'back'): Element {
    return page.querySelector(`[data-face="${side}"]`)!;
  }

  function testId(id: string): string {
    return page.querySelector(`[data-testid="${id}"]`)!.textContent!.replace(/\s+/g, ' ').trim();
  }

  async function typeSearch(text: string) {
    const input = page.querySelector<HTMLInputElement>('#busca-caderno')!;
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function playLevelOne() {
    clickAndRequest('Jogar Nível 1');
    await answer(mockResponse);
    await startGame();
    await flip(0, 1, 2, 3);
    await waitTimers();
  }

  it('mostra os níveis com só o primeiro liberado', async () => {
    await setup();

    expect(page.querySelectorAll('[data-testid^="nivel-"]')).toHaveLength(4);
    expect(button('Jogar Nível 1').disabled).toBe(false);
    const level2 = page.querySelector('[data-testid="nivel-2"]')!;
    expect(level2.textContent).toContain('Vença o nível 1 para liberar');
    expect(level2.querySelector('button')).toBeNull();
    // Sem recorde ainda, a linha do nível mostra só o nome.
    expect(page.querySelector('[data-testid="nivel-1"]')!.textContent).not.toContain('Recorde');
  });

  it('carrega o nível 1, abre o estudo e depois mostra 4 cartas viradas para baixo', async () => {
    await setup();
    clickAndRequest('Jogar Nível 1');

    expect(page.querySelectorAll('[data-testid="skeleton"] li')).toHaveLength(4);

    await answer(mockResponse);
    expect(page.querySelector('h1')!.textContent).toContain('Estudo do nível 1');
    await startGame();

    expect(cards()).toHaveLength(4);
    expect(cards().every((c) => c.getAttribute('aria-label')!.includes('virada para baixo'))).toBe(
      true,
    );
    // Primeira vez no nível: ainda não há recorde para mostrar.
    expect(page.textContent).not.toContain('Recorde:');
  });

  it('com o banco local (useMock), abre o nível na hora e sem chamar a rede', async () => {
    await setup([{ provide: WordsApi, useExisting: MockWordsApi }]);

    await click('Jogar Nível 1');
    expect(page.querySelector('[data-testid="skeleton"]')).toBeNull();
    expect(page.querySelector('h1')!.textContent).toContain('Estudo do nível 1');

    await startGame();
    expect(cards()).toHaveLength(4);
    http.expectNone(() => true);
  });

  it('com o banco local, a folha vira do menu direto para o estudo (sem passar pelo carregando)', async () => {
    await setup([{ provide: WordsApi, useExisting: MockWordsApi }]);
    // Como no navegador: a tela atual é fotografada no quadro seguinte, e só então a nova é desenhada.
    const viradas: string[] = [];
    const startViewTransition = (update: () => void) => {
      const done = new Promise<void>((resolve) =>
        setTimeout(() => {
          viradas.push(page.querySelector('h1')!.textContent!.trim());
          update();
          resolve();
        }),
      );
      return { ready: done, finished: done, updateCallbackDone: done };
    };
    Object.defineProperty(document, 'startViewTransition', {
      value: startViewTransition,
      configurable: true,
    });
    try {
      await click('Jogar Nível 1');
      await new Promise((resolve) => setTimeout(resolve));
      await fixture.whenStable();
    } finally {
      Reflect.deleteProperty(document, 'startViewTransition');
    }

    expect(viradas).toEqual(['Bora estudar!']);
    expect(page.querySelector('h1')!.textContent).toContain('Estudo do nível 1');
  });

  it('palavra + significado formam par; par errado fecha sozinho', async () => {
    await setup();
    clickAndRequest('Jogar Nível 1');
    await answer(mockResponse);
    await startGame();

    await flip(0);
    expect(cards()[0].getAttribute('aria-label')).toBe('Carta 1, inglês: curious');

    await flip(2);
    expect(stat('Jogadas')).toBe('1');
    expect(cards()[2].getAttribute('aria-label')).toBe('Carta 3, inglês: improve');

    await waitTimers();
    expect(cards()[0].getAttribute('aria-label')).toContain('virada para baixo');
    expect(cards()[2].getAttribute('aria-label')).toContain('virada para baixo');

    await flip(0, 1);
    expect(cards()[1].getAttribute('aria-label')).toBe(
      'Carta 2, português: curioso, par encontrado',
    );
    expect(cards()[0].disabled).toBe(true);
    expect(stat('Pares')).toBe('1/2');
    expect(stat('Jogadas')).toBe('2');
  });

  it('ao vencer: mostra tempo, recorde e as palavras, salva e libera o próximo nível', async () => {
    await setup();
    await playLevelOne();

    expect(page.querySelector('h1')!.textContent).toContain('Nível 1 concluído!');
    expect(page.textContent).toContain('Novo recorde!');
    expect(stat('Jogadas')).toBe('2');
    expect(stat('Tempo')).toMatch(/^\d+:\d{2},\d$/);
    expect(page.querySelector('[role="img"][aria-label="3 de 3 estrelas"]')).not.toBeNull();
    expect(page.textContent).toContain('Nenhum erro com carta já vista');

    const words = [...page.querySelectorAll('app-word-card h3')].map((h) => h.textContent!.trim());
    expect(words).toEqual(['curious', 'improve']);
    const firstWord = page.querySelector('app-word-card')!.textContent!;
    expect(firstWord).toContain('curioso');
    expect(firstWord).toContain('Curioso; interessado em aprender ou descobrir algo.');
    expect(firstWord).toContain('She is curious about other cultures.');

    const saved = JSON.parse(localStorage.getItem(PROGRESS_STORAGE_KEY)!);
    expect(saved.unlockedLevel).toBe(2);
    expect(saved.bestTimes[1]).toBeTypeOf('number');

    await click('Ver níveis');
    expect(button('Jogar Nível 2').disabled).toBe(false);
    const level1 = page.querySelector('[data-testid="nivel-1"]')!;
    expect(level1.textContent).toContain('Recorde');
    expect(level1.querySelector('[aria-label="3 de 3 estrelas"]')).not.toBeNull();
    // O nível recém-liberado anima uma vez só.
    expect(page.querySelector('[data-testid="nivel-2"] [data-unlocking]')).not.toBeNull();

    clickAndRequest('Jogar Nível 1');
    await answer(mockResponse);
    await click('Sair do estudo');
    expect(page.querySelector('[data-unlocking]')).toBeNull();
  });

  it('errar o par de uma carta já vista custa uma estrela', async () => {
    await setup();
    clickAndRequest('Jogar Nível 1');
    await answer(mockResponse);
    await startGame();

    await flip(0, 2); // curious × improve: as duas eram novas, não conta
    await waitTimers();
    await flip(1, 3); // curioso × melhorar: o par de "curioso" (carta 1) já tinha sido visto
    await waitTimers();
    await flip(0, 1, 2, 3);
    await waitTimers();

    expect(page.querySelector('[role="img"][aria-label="2 de 3 estrelas"]')).not.toBeNull();
    expect(page.textContent).toContain('1 erro com carta já vista');
  });

  it('no resultado, os botões de ouvir falam a palavra e a frase de exemplo', async () => {
    const speak = vi.fn();
    await setup([{ provide: Pronunciation, useValue: { supported: true, speak } }]);
    await playLevelOne();

    await click('Ouvir curious');
    expect(speak).toHaveBeenLastCalledWith('curious');

    const firstCard = page.querySelector('app-word-card')!;
    [...firstCard.querySelectorAll('button')]
      .find((b) => b.textContent!.includes('Ouvir a frase'))!
      .click();
    expect(speak).toHaveBeenLastCalledWith('She is curious about other cultures.');
  });

  it('o botão de som liga e desliga e lembra da escolha', async () => {
    await setup();
    const toggle = button('Som');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');

    await click('Som');

    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(localStorage.getItem(SOUND_STORAGE_KEY)).toBe('desligado');
  });

  it('o botão de tema, ao lado do som, escurece o caderno e lembra da escolha', async () => {
    await setup();
    const toggle = button('Tema escuro');
    expect(toggle.nextElementSibling).toBe(button('Som'));
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(document.documentElement.dataset['theme']).toBe('light');

    await click('Tema escuro');

    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('escuro');
    delete document.documentElement.dataset['theme'];
  });

  it('próximo nível busca palavras novas e monta 6 cartas', async () => {
    await setup();
    await playLevelOne();

    clickAndRequest('Próximo nível');
    await answer(mockResponse, { quantidade: 3 });
    await startGame();

    expect(page.querySelector('h1')!.textContent).toContain('Encontre os 3 pares');
    expect(cards()).toHaveLength(6);
  });

  it('mostra o erro da API e tenta de novo', async () => {
    await setup();
    clickAndRequest('Jogar Nível 1');
    await answer(
      { error: 'Muitas requisições. Tente novamente mais tarde.' },
      { status: 429, statusText: 'Too Many Requests' },
    );

    const alert = page.querySelector('[role="alert"]')!;
    expect(alert.textContent).toContain('Limite de pedidos atingido');
    expect(alert.textContent).toContain('Muitas requisições. Tente novamente mais tarde.');

    clickAndRequest('Tentar de novo');
    await answer(mockResponse);

    expect(page.querySelector('[role="alert"]')).toBeNull();
    await startGame();
    expect(cards()).toHaveLength(4);
  });

  it('avisa quando a API devolve palavras de menos para o nível', async () => {
    await setup();
    clickAndRequest('Jogar Nível 1');
    await answer([{ word: 'brave', description: 'corajoso', useCase: 'Be brave.' }]);

    expect(page.querySelector('[role="alert"]')!.textContent).toContain(
      'Poucas palavras para este nível',
    );
  });

  it('sair do nível volta para a lista de níveis', async () => {
    await setup();
    clickAndRequest('Jogar Nível 1');
    await answer(mockResponse);
    await startGame();

    await click('Sair do nível');

    expect(page.querySelector('h2')!.textContent).toContain('Escolha um nível');
    expect(cards()).toHaveLength(0);
  });

  it('estudo antes do jogo: vira e passa as fichas e guarda as palavras no caderno', async () => {
    await setup();
    clickAndRequest('Jogar Nível 1');
    await answer(mockResponse);

    expect(testId('posicao-ficha')).toBe('palavra 1 de 2');
    expect(face('front').querySelector('h2')!.textContent!.trim()).toBe('curious');
    expect(face('back').getAttribute('aria-hidden')).toBe('true');
    expect(button('Ficha anterior').disabled).toBe(true);

    await click('Virar a ficha');
    expect(face('front').getAttribute('aria-hidden')).toBe('true');
    expect(face('back').getAttribute('aria-hidden')).toBe('false');
    expect(face('back').textContent).toContain('curioso');
    expect(face('back').textContent).toContain('She is curious about other cultures.');

    await click('Próxima ficha');
    expect(testId('posicao-ficha')).toBe('palavra 2 de 2');
    expect(face('front').querySelector('h2')!.textContent!.trim()).toBe('improve');
    expect(face('back').getAttribute('aria-hidden')).toBe('true');
    expect(button('Próxima ficha').disabled).toBe(true);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    await fixture.whenStable();
    expect(testId('posicao-ficha')).toBe('palavra 1 de 2');

    const saved = JSON.parse(localStorage.getItem(NOTEBOOK_STORAGE_KEY)!);
    expect(saved.map((e: { word: { word: string } }) => e.word.word)).toEqual([
      'curious',
      'improve',
    ]);

    await startGame();
    const texts = cards().map((c) => c.getAttribute('data-card'));
    expect(texts).toHaveLength(4);
  });

  it('nas fichas de estudo, a palavra só é falada no botão Ouvir', async () => {
    const speak = vi.fn();
    await setup([{ provide: Pronunciation, useValue: { supported: true, speak } }]);
    clickAndRequest('Jogar Nível 1');
    await answer(mockResponse);

    await click('Próxima ficha');
    await click('Ficha anterior');
    expect(speak).not.toHaveBeenCalled();

    await click('Ouvir');
    expect(speak).toHaveBeenCalledExactlyOnceWith('curious');
  });

  it('continuar estudando: revisa as fichas e volta ao resultado sem comemorar de novo', async () => {
    await setup();
    await playLevelOne();
    expect(page.querySelector('.animate-confetti')).not.toBeNull();

    await click('Revisar as fichas');
    expect(page.querySelector('h1')!.textContent).toContain('Revisão do nível 1');
    expect(testId('posicao-ficha')).toBe('palavra 1 de 2');

    await click('Voltar ao resultado');
    expect(page.querySelector('h1')!.textContent).toContain('Nível 1 concluído!');
    expect(page.querySelector('.animate-confetti')).toBeNull();
  });

  it('quiz: mostra acerto e erro na hora e o placar no fim', async () => {
    await setup();
    await playLevelOne();

    await click('Fazer o quiz');
    expect(page.querySelector('h1')!.textContent).toContain('Quiz do nível 1');
    expect(testId('posicao-pergunta')).toBe('pergunta 1 de 2');
    expect(page.textContent).toContain('“curioso”?');

    page.querySelector<HTMLButtonElement>('[data-option="curious"]')!.click();
    await fixture.whenStable();
    expect(testId('feedback-quiz')).toContain('isso!');
    expect(page.querySelector<HTMLButtonElement>('[data-option="borrow"]')!.disabled).toBe(true);

    await click('Próxima pergunta');
    expect(testId('frase-lacuna')).toBe('I practice English every day to lacuna my speaking.');
    page.querySelector<HTMLButtonElement>('[data-option="borrow"]')!.click();
    await fixture.whenStable();
    expect(testId('feedback-quiz')).toContain('quase!');
    expect(testId('feedback-quiz')).toContain('A resposta é improve (melhorar).');

    await click('Ver resultado do quiz');
    expect(testId('placar-quiz')).toBe('1 de 2');

    await click('Voltar ao resultado');
    expect(page.querySelector('h1')!.textContent).toContain('Nível 1 concluído!');
  });

  it('caderno: lista as palavras estudadas, busca e marca como dominada', async () => {
    await setup();
    await click('Caderno');
    expect(page.textContent).toContain('Seu caderno ainda está vazio');

    await click('Escolher um nível');
    clickAndRequest('Jogar Nível 1');
    await answer(mockResponse);
    await click('Sair do estudo');

    await click('Caderno');
    const words = () =>
      [...page.querySelectorAll('app-word-card h3')].map((h) => h.textContent!.trim());
    expect(words()).toEqual(['curious', 'improve']);

    await typeSearch('MELHOR');
    expect(words()).toEqual(['improve']);
    await typeSearch('xyz');
    expect(testId('busca-vazia')).toBe('Nenhuma palavra encontrada para “xyz”.');
    await typeSearch('');

    const master = page.querySelector<HTMLButtonElement>('app-word-card button[aria-pressed]')!;
    expect(master.getAttribute('aria-pressed')).toBe('false');
    master.click();
    await fixture.whenStable();

    expect(master.getAttribute('aria-pressed')).toBe('true');
    expect(page.textContent).toContain('1 dominada');
    const saved = JSON.parse(localStorage.getItem(NOTEBOOK_STORAGE_KEY)!);
    expect(saved[0]).toEqual(expect.objectContaining({ mastered: true }));
  });

  it('avisa que a API pode estar acordando quando a resposta demora', async () => {
    await setup();
    vi.useFakeTimers();
    clickAndRequest('Jogar Nível 1');

    expect(page.querySelector('[data-testid="slow-notice"]')).toBeNull();
    vi.advanceTimersByTime(SLOW_REQUEST_MS);
    TestBed.tick();
    expect(page.querySelector('[data-testid="slow-notice"]')).not.toBeNull();

    vi.useRealTimers();
    await answer(mockResponse);
    expect(page.querySelector('[data-testid="slow-notice"]')).toBeNull();
  });
});

describe('pageTurn (para que lado a folha vira)', () => {
  const level = LEVELS[0];
  const levels: Screen = { name: 'menu', tab: 'levels' };
  const notebook: Screen = { name: 'menu', tab: 'notebook' };
  const study: Screen = { name: 'study', level, words: [] };
  const finished: FinishedScreen = {
    name: 'finished',
    level,
    words: [],
    result: {} as LevelResult,
    memoryErrors: 0,
    celebrate: false,
  };

  it('avança ao entrar no nível, no jogo, no resultado e na revisão', () => {
    expect(pageTurn(levels, study)).toBe('forward');
    expect(pageTurn(study, { name: 'playing', level, words: [], deck: [] })).toBe('forward');
    expect(pageTurn({ name: 'playing', level, words: [], deck: [] }, finished)).toBe('forward');
    expect(pageTurn(finished, { name: 'quiz', from: finished })).toBe('forward');
    expect(pageTurn(finished, study)).toBe('forward');
  });

  it('volta ao sair para os níveis ou da revisão para o resultado', () => {
    expect(pageTurn(study, levels)).toBe('back');
    expect(pageTurn(finished, levels)).toBe('back');
    expect(pageTurn({ name: 'review', from: finished }, finished)).toBe('back');
    expect(pageTurn({ name: 'quiz', from: finished }, finished)).toBe('back');
  });

  it('entre as abas, o Caderno fica depois dos Níveis', () => {
    expect(pageTurn(levels, notebook)).toBe('forward');
    expect(pageTurn(notebook, levels)).toBe('back');
  });
});
