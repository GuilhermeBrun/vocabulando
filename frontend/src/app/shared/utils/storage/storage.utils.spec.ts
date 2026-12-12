import { readJsonStorage, readStorage, writeJsonStorage, writeStorage } from './storage.utils';

describe('armazenamento do navegador', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('grava e lê texto e JSON', () => {
    writeStorage('texto', 'valor');
    writeJsonStorage('json', { nivel: 2 });

    expect(readStorage('texto')).toBe('valor');
    expect(readJsonStorage('json')).toEqual({ nivel: 2 });
  });

  it('devolve null sem valor ou com JSON inválido', () => {
    localStorage.setItem('quebrado', '{nao é json');

    expect(readStorage('faltando')).toBeNull();
    expect(readJsonStorage('faltando')).toBeNull();
    expect(readJsonStorage('quebrado')).toBeNull();
  });

  it('não quebra a tela quando o navegador bloqueia o armazenamento', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('cota cheia');
    });

    expect(() => writeStorage('texto', 'valor')).not.toThrow();
    expect(readStorage('texto')).toBeNull();
    expect(readJsonStorage('texto')).toBeNull();
  });
});
