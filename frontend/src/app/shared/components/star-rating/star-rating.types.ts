export interface StarSlot {
  readonly slot: number;
  readonly filled: boolean;
  readonly delayMs: number | null;
}
