export interface Level {
  readonly number: number;
  readonly pairs: number;
}

/** Grade de cartas: colunas e largura máxima da tela de jogo (classes do Tailwind). */
export interface BoardLayout {
  readonly columns: string;
  readonly width: string;
}
