export type IconName =
  | 'close'
  | 'check'
  | 'sound-on'
  | 'sound-off'
  | 'moon'
  | 'sun'
  | 'lock'
  | 'search'
  | 'alert'
  | 'arrow-left'
  | 'arrow-right'
  | 'flip';

export interface IconShape {
  readonly path: string;
  /** Ícones com furo (cadeado, lupa) usam a regra `evenodd`. */
  readonly evenOdd?: boolean;
}
