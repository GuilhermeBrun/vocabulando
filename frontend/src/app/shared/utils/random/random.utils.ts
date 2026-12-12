/**
 * Número aleatório em [0, 1) tirado do gerador criptográfico do navegador.
 * @returns Um número em [0, 1).
 */
export function secureRandom(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
}

/**
 * Embaralha uma lista (Fisher-Yates), sem alterar a original.
 * @param items Itens a embaralhar.
 * @param random Fonte de aleatoriedade em [0, 1); os testes usam uma função fixa.
 * @returns Uma nova lista com os mesmos itens em outra ordem.
 */
export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
