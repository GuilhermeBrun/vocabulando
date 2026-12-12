import { formatDuration } from './format-duration';

describe('formatDuration', () => {
  it.each([
    [0, '0:00,0'],
    [99, '0:00,0'],
    [7_450, '0:07,4'],
    [65_300, '1:05,3'],
    [600_000, '10:00,0'],
    [-50, '0:00,0'],
  ])('%i ms → %s', (ms, text) => {
    expect(formatDuration(ms)).toBe(text);
  });
});
