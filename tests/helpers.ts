import type { BingoGame } from '../src/types/bingo';

export function gameWith(changes: Partial<BingoGame> = {}): BingoGame {
  return {
    playersCount: 4, maxLines: 1, maxBingos: 1, linesAwarded: 0, bingosAwarded: 0,
    drawnNumbers: [], status: 'playing', claim: null, ...changes,
  };
}
