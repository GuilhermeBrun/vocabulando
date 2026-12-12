import { TextPart } from './text.types';

/**
 * Chave de comparação de uma palavra: sem espaços nas pontas e em minúsculas.
 * @param text Palavra ou expressão.
 * @returns A chave usada para comparar palavras ("Curious " e "curious" são iguais).
 */
export function wordKey(text: string): string {
  return text.trim().toLowerCase();
}

/**
 * Prepara um texto para busca, sem diferenciar maiúsculas nem acentos ("cafe" acha "café").
 * @param text Texto digitado ou texto onde se busca.
 * @returns O texto em minúsculas, sem acentos e sem espaços nas pontas.
 */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replaceAll(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

/**
 * Divide a frase de exemplo em trechos, marcando onde a palavra estudada aparece.
 * Ignora maiúsculas e aceita sufixos simples ("borrow" marca "borrowed").
 * A tela renderiza os trechos como texto, sem `innerHTML`.
 * @param sentence Frase de exemplo.
 * @param word Palavra a destacar.
 * @returns Os trechos da frase, na ordem, com `match` nos que são a palavra.
 */
export function highlightWord(sentence: string, word: string): TextPart[] {
  const term = word.trim();
  if (!term) {
    return [{ text: sentence, match: false }];
  }

  const escaped = term
    .replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`)
    .replaceAll(/\s+/g, String.raw`\s+`);
  const pattern = new RegExp(String.raw`\b${escaped}[a-z]*`, 'gi');

  const parts: TextPart[] = [];
  let cursor = 0;
  for (const found of sentence.matchAll(pattern)) {
    const start = found.index;
    if (start > cursor) {
      parts.push({ text: sentence.slice(cursor, start), match: false });
    }
    parts.push({ text: found[0], match: true });
    cursor = start + found[0].length;
  }
  if (cursor < sentence.length) {
    parts.push({ text: sentence.slice(cursor), match: false });
  }
  return parts;
}
