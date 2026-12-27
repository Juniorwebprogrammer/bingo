import type { BingoGame, Claim, GameStatus } from '../types/bingo';

export const GAME_ID = 'main';

export interface GameRow {
  id: string;
  players_count: number;
  drawn_numbers: number[];
  status: GameStatus;
  claim: Claim | null;
  line_awarded: boolean;
  version: number;
}

export function toGame(row: GameRow): BingoGame {
  return {
    playersCount: row.players_count,
    drawnNumbers: row.drawn_numbers,
    status: row.status,
    claim: row.claim,
    lineAwarded: row.line_awarded,
  };
}

export function toRow(game: BingoGame, version: number): Omit<GameRow, 'id'> {
  return {
    players_count: game.playersCount,
    drawn_numbers: game.drawnNumbers,
    status: game.status,
    claim: game.claim,
    line_awarded: game.lineAwarded,
    version,
  };
}