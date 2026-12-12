/**
 * Diz se a tela pode animar: sem "reduzir movimento" e com as APIs de animação (nos testes, não).
 * @returns `true` quando a animação do tempo deve rodar.
 */
export function canAnimate(): boolean {
  return (
    typeof requestAnimationFrame === 'function' &&
    typeof matchMedia === 'function' &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Curva de desaceleração (ease-out cúbica) do tempo contando.
 * @param progress Andamento da animação, de 0 a 1.
 * @returns O andamento suavizado, de 0 a 1.
 */
export function easeOutCubic(progress: number): number {
  return 1 - (1 - progress) ** 3;
}

/**
 * Texto dos erros de memória do nível.
 * @param errors Pares errados com carta já vista.
 * @returns A frase para a tela de resultado.
 */
export function memoryErrorsText(errors: number): string {
  if (errors === 0) {
    return 'Nenhum erro com carta já vista';
  }
  return errors === 1 ? '1 erro com carta já vista' : `${errors} erros com cartas já vistas`;
}
