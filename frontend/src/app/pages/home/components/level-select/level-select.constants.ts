/** O som de "liberado" toca quando o número do nível está no auge da animação. */
export const UNLOCK_SOUND_DELAY_MS = 600;

/** Cor da tinta do número de cada nível, escrito à mão no sumário. */
export const LEVEL_INKS: Readonly<Record<number, string>> = {
  1: 'var(--color-leaf-700)',
  2: 'var(--color-pen-600)',
  3: 'var(--color-marker-800)',
  4: 'var(--color-margin-700)',
};
