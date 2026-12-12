export interface TextPart {
  readonly text: string;
  readonly match: boolean;
}

/**
 * Divide a frase de exemplo em trechos, marcando onde a palavra estudada aparece.
 * Ignora maiúsculas e aceita sufixos simples ("borrow" marca "borrowed").
 * A tela renderiza os trechos como texto, sem `innerHTML`.
 */
export function highlightWord(sentence: string, word: string): TextPart[] {
  const term = word.trim();
  if (!term) {
    return [{ text: sentence, match: false }];
  }

  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
  const pattern = new RegExp(`\\b${escaped}[a-z]*`, 'gi');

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
