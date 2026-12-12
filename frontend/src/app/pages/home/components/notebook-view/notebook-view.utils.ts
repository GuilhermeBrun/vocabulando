import { NotebookEntry } from '@shared/data-access';
import { normalizeText } from '@shared/utils';

/**
 * Filtra o caderno pela busca, sem diferenciar maiúsculas nem acentos.
 * @param entries Palavras do caderno.
 * @param query Texto digitado.
 * @returns As entradas cuja palavra, tradução ou explicação contém a busca; sem busca, todas.
 */
export function searchNotebook(
  entries: readonly NotebookEntry[],
  query: string,
): readonly NotebookEntry[] {
  const term = normalizeText(query);
  if (!term) {
    return entries;
  }
  return entries.filter(({ word }) =>
    [word.word, word.translation ?? '', word.description].some((text) =>
      normalizeText(text).includes(term),
    ),
  );
}

/**
 * Escolhe entre singular e plural.
 * @param count Quantidade.
 * @param singular Palavra no singular.
 * @param plural Palavra no plural.
 * @returns A forma certa para a quantidade.
 */
export function plural(count: number, singular: string, plural: string): string {
  return count === 1 ? singular : plural;
}
