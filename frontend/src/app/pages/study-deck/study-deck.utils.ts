/**
 * Põe a classe que anima o elemento e avisa quando a animação termina. Sem animação (movimento
 * reduzido ou CSS ausente, como nos testes), avisa na hora.
 * @param element Elemento a animar.
 * @param className Classe com a animação.
 * @param done Chamado ao fim da animação.
 */
export function playOnce(element: Element, className: string, done: () => void): void {
  element.classList.add(className);
  const { animationName } = getComputedStyle(element);
  if (!animationName || animationName === 'none') {
    done();
    return;
  }
  const finish = (event: Event): void => {
    if (event.target !== element) {
      return;
    }
    element.removeEventListener('animationend', finish);
    element.removeEventListener('animationcancel', finish);
    done();
  };
  element.addEventListener('animationend', finish);
  element.addEventListener('animationcancel', finish);
}

/**
 * Diz se a tecla deve passar as fichas: sem modificadores e fora de campos de texto.
 * @param event Tecla pressionada.
 * @returns `true` quando a tecla é para o monte de fichas.
 */
export function isDeckKey(event: KeyboardEvent): boolean {
  const target = event.target instanceof Element ? event.target : null;
  return !(event.altKey || event.ctrlKey || event.metaKey || target?.closest('input, textarea'));
}
