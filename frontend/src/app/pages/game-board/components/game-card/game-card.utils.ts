import { CardStatus, MemoryCard } from '@shared/game';

/**
 * Tamanho do texto da carta pela largura da própria carta (container query). Palavra e tradução
 * curta aparecem grandes; explicação longa usa letra menor.
 * @param text Texto da carta.
 * @returns As classes de tamanho e peso da letra.
 */
export function cardTextSize(text: string): string {
  if (text.length <= 11) {
    return 'text-sm font-extrabold @min-[8rem]:text-lg @min-[10rem]:text-xl';
  }
  if (text.length <= 30) {
    return 'text-sm font-extrabold @min-[10rem]:text-lg';
  }
  if (text.length <= 70) {
    return 'text-xs font-semibold @min-[10rem]:text-sm';
  }
  return 'text-[0.6875rem] font-semibold @min-[10rem]:text-xs';
}

/**
 * Nome acessível da carta, com a posição e o que dá para ver dela.
 * @param card Carta da mesa.
 * @param status Estado visual da carta.
 * @param position Posição na mesa, a partir de 1.
 * @returns Ex.: "Carta 3, inglês: improve" ou "Carta 2, virada para baixo".
 */
export function cardLabel(card: MemoryCard, status: CardStatus, position: number): string {
  const prefix = `Carta ${position}`;
  if (status === 'down') {
    return `${prefix}, virada para baixo`;
  }
  const language = card.kind === 'word' ? 'inglês' : 'português';
  const suffix = status === 'matched' ? ', par encontrado' : '';
  return `${prefix}, ${language}: ${card.text}${suffix}`;
}
