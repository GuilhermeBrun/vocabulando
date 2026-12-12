import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Provider } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import mockResponse from '../../../backend/mock/ask.json';
import { App, SLOW_REQUEST_MS } from './app';
import { SOUND_STORAGE_KEY } from './audio/game-sound';
import { Pronunciation } from './audio/pronunciation';
import { GAME_TIMING } from './game/game-board';
import { PROGRESS_STORAGE_KEY } from './game/game-progress';
import { DECK_RANDOM } from './game/memory-deck';
import { MockWordsApi } from './words/mock-words-api';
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

  async function playLevelOne() {
    clickAndRequest('Jogar nível 1');
    await answer(mockResponse);
    await flip(0, 1, 2, 3);
    await waitTimers();
  }

  it('mostra os níveis com só o primeiro liberado', async () => {
    await setup();

    expect(page.querySelectorAll('[data-testid^="nivel-"]')).toHaveLength(4);
    expect(button('Jogar nível 1').disabled).toBe(false);
    const level2 = page.querySelector('[data-testid="nivel-2"]')!;
    expect(level2.textContent).toContain('Vença o nível 1 para liberar');
    expect(level2.querySelector('button')).toBeNull();
    expect(page.querySelector('[data-testid="nivel-1"]')!.textContent).toContain(
      'Sem recorde ainda',
    );
  });

  it('carrega o nível 1 com 4 cartas viradas para baixo', async () => {
    await setup();
    clickAndRequest('Jogar nível 1');

    expect(page.querySelectorAll('[data-testid="skeleton"] li')).toHaveLength(4);

    await answer(mockResponse);

    expect(cards()).toHaveLength(4);
    expect(cards().every((c) => c.getAttribute('aria-label')!.includes('virada para baixo'))).toBe(
      true,
    );
    expect(page.textContent).toContain('O tempo começa quando você virar a primeira carta');
  });

  it('com o banco local (useMock), abre o nível na hora e sem chamar a rede', async () => {
    await setup([{ provide: WordsApi, useExisting: MockWordsApi }]);

    await click('Jogar nível 1');

    expect(cards()).toHaveLength(4);
    expect(page.querySelector('[data-testid="skeleton"]')).toBeNull();
    http.expectNone(() => true);
  });

  it('palavra + significado formam par; par errado fecha sozinho', async () => {
    await setup();
    clickAndRequest('Jogar nível 1');
    await answer(mockResponse);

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
    expect(button('Jogar nível 2').disabled).toBe(false);
    const level1 = page.querySelector('[data-testid="nivel-1"]')!;
    expect(level1.textContent).toContain('Recorde');
    expect(level1.querySelector('[aria-label="3 de 3 estrelas"]')).not.toBeNull();
    // O nível recém-liberado anima uma vez só.
    expect(page.querySelector('[data-testid="nivel-2"] [data-unlocking]')).not.toBeNull();

    clickAndRequest('Jogar nível 1');
    await answer(mockResponse);
    await click('Sair do nível');
    expect(page.querySelector('[data-unlocking]')).toBeNull();
  });

  it('errar o par de uma carta já vista custa uma estrela', async () => {
    await setup();
    clickAndRequest('Jogar nível 1');
    await answer(mockResponse);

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

  it('próximo nível busca palavras novas e monta 6 cartas', async () => {
    await setup();
    await playLevelOne();

    clickAndRequest('Próximo nível');
    await answer(mockResponse, { quantidade: 3 });

    expect(page.querySelector('h1')!.textContent).toContain('Encontre os 3 pares');
    expect(cards()).toHaveLength(6);
  });

  it('mostra o erro da API e tenta de novo', async () => {
    await setup();
    clickAndRequest('Jogar nível 1');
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
    expect(cards()).toHaveLength(4);
  });

  it('avisa quando a API devolve palavras de menos para o nível', async () => {
    await setup();
    clickAndRequest('Jogar nível 1');
    await answer([{ word: 'brave', description: 'corajoso', useCase: 'Be brave.' }]);

    expect(page.querySelector('[role="alert"]')!.textContent).toContain(
      'Poucas palavras para este nível',
    );
  });

  it('sair do nível volta para a lista de níveis', async () => {
    await setup();
    clickAndRequest('Jogar nível 1');
    await answer(mockResponse);

    await click('Sair do nível');

    expect(page.querySelector('h1')!.textContent).toContain('Escolha um nível');
    expect(cards()).toHaveLength(0);
  });

  it('avisa que a API pode estar acordando quando a resposta demora', async () => {
    await setup();
    vi.useFakeTimers();
    clickAndRequest('Jogar nível 1');

    expect(page.querySelector('[data-testid="slow-notice"]')).toBeNull();
    vi.advanceTimersByTime(SLOW_REQUEST_MS);
    TestBed.tick();
    expect(page.querySelector('[data-testid="slow-notice"]')).not.toBeNull();

    vi.useRealTimers();
    await answer(mockResponse);
    expect(page.querySelector('[data-testid="slow-notice"]')).toBeNull();
  });
});
