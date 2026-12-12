/**
 * Lê um texto do `localStorage`.
 * @param key Chave do valor.
 * @returns O texto guardado, ou `null` sem valor ou com o armazenamento bloqueado (modo privado).
 */
export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Grava um texto no `localStorage`. Sem armazenamento (modo privado, cota cheia), o valor vale
 * só nesta aba.
 * @param key Chave do valor.
 * @param value Texto a guardar.
 */
export function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Sem armazenamento: o valor vale só nesta aba.
  }
}

/**
 * Lê um JSON do `localStorage`.
 * @param key Chave do valor.
 * @returns O valor convertido, ou `null` sem valor, com JSON inválido ou sem armazenamento.
 */
export function readJsonStorage(key: string): unknown {
  const raw = readStorage(key);
  if (raw === null) {
    return null;
  }
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

/**
 * Grava um valor como JSON no `localStorage`.
 * @param key Chave do valor.
 * @param value Valor a guardar.
 */
export function writeJsonStorage(key: string, value: unknown): void {
  writeStorage(key, JSON.stringify(value));
}
