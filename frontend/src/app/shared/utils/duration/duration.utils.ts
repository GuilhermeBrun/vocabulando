/**
 * Formata milissegundos como `m:ss,d` (ex.: `1:05,3`).
 * @param ms Duração em milissegundos; valores negativos contam como zero.
 * @returns A duração em minutos, segundos e décimos.
 */
export function formatDuration(ms: number): string {
  const tenths = Math.floor(Math.max(0, ms) / 100);
  const minutes = Math.floor(tenths / 600);
  const seconds = Math.floor((tenths % 600) / 10);
  return `${minutes}:${String(seconds).padStart(2, '0')},${tenths % 10}`;
}
