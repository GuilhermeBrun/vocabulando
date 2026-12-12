/** Contorno de uma estrela num quadro de 24×24. */
export const STAR_PATH =
  'M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52l-5.88 3.09 1.12-6.55L2.48 9.42l6.58-.96L12 2.5Z';

/** Na comemoração, cada estrela acesa entra um pouco depois da anterior. */
export const STAR_DELAY_MS = { start: 250, step: 180 } as const;

/** Classes completas (o Tailwind só gera as classes que aparecem inteiras no código). */
export const STAR_CLASSES = {
  small: { filled: 'size-4 text-marker-400', empty: 'size-4 text-rule' },
  large: { filled: 'size-10 text-marker-400', empty: 'size-10 text-rule' },
  animated: 'motion-safe:animate-star',
} as const;
