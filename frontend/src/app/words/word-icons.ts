/**
 * Pictograma de cada palavra do banco local: código do emoji no OpenMoji
 * (https://openmoji.org, CC BY-SA 4.0). Os arquivos ficam em `public/pictogramas/`.
 * Palavras sem um desenho claro (ex.: "although") ficam de fora e aparecem sem imagem.
 */
const WORD_ICONS: Readonly<Record<string, string>> = {
  curious: '1F9D0',
  improve: '1F4C8',
  borrow: '1FAF4',
  although: '2696',
  reliable: '1F6E1',
  achieve: '1F3C6',
  schedule: '1F4C5',
  challenge: '1F9D7',
  meanwhile: '23F3',
  awkward: '1F62C',
  purpose: '1F3AF',
  eventually: '1F3C1',
  actually: '261D',
  pretend: '1F3AD',
  support: '1F91D',
  lunch: '1F96A',
  knowledge: '1F9E0',
  healthy: '1F957',
  weather: '26C5',
  busy: '1F41D',
  explain: '1F9D1-200D-1F3EB',
  journey: '1F9F3',
  grateful: '1F64F',
  'figure out': '1F9E9',
  remember: '1F4AD',
  library: '1F4DA',
  push: '1FAF8',
  brave: '1F981',
  tidy: '1F9F9',
};

/** Caminho do pictograma da palavra, ou `null` se ela não tiver um. */
export function pictogramFor(word: string): string | null {
  const code = WORD_ICONS[word.trim().toLowerCase()];
  return code ? `pictogramas/${code}.svg` : null;
}
