import { MemoryCard } from '@shared/game';

import { cardLabel, cardTextSize } from './game-card.utils';

const WORD: MemoryCard = { id: 0, pairId: 0, kind: 'word', text: 'improve' };
const MEANING: MemoryCard = { id: 1, pairId: 0, kind: 'meaning', text: 'melhorar' };

describe('carta do jogo', () => {
  it('diminui a letra conforme o texto cresce', () => {
    expect(cardTextSize('curious')).toContain('text-xl');
    expect(cardTextSize('pegar emprestado de alguém')).toContain('@min-[10rem]:text-lg');
    expect(cardTextSize('x'.repeat(50))).toBe('text-xs font-semibold @min-[10rem]:text-sm');
    expect(cardTextSize('x'.repeat(80))).toContain('text-[0.6875rem]');
  });

  it('diz a posição e o que dá para ver da carta', () => {
    expect(cardLabel(WORD, 'down', 2)).toBe('Carta 2, virada para baixo');
    expect(cardLabel(WORD, 'up', 3)).toBe('Carta 3, inglês: improve');
    expect(cardLabel(MEANING, 'wrong', 1)).toBe('Carta 1, português: melhorar');
    expect(cardLabel(MEANING, 'matched', 4)).toBe('Carta 4, português: melhorar, par encontrado');
  });
});
