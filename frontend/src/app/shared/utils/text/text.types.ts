/** Trecho de uma frase; `match` marca onde a palavra estudada aparece. */
export interface TextPart {
  readonly text: string;
  readonly match: boolean;
}
