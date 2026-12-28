import type { BingoGame, Claim, GameStatus } from '../types/bingo';

export const GAME_ID = 'main';

export interface GameRow {
  id: string;
  players_count: number;
  drawn_numbers: number[];
  status: GameStatus;
  claim: Claim | null;
  max_lines: number;
  max_bingos: number;
  lines_awarded: number;
  bingos_awarded: number;
  version: number;
}

export function toGame(row: GameRow): BingoGame {
  return {
    playersCount: row.players_count,
    drawnNumbers: row.drawn_numbers,
    status: row.status,
    claim: row.claim,
    // Valores por defecto por si la base de datos aún no tiene la migración 001
    maxLines: row.max_lines ?? 1,
    maxBingos: row.max_bingos ?? 1,
    linesAwarded: row.lines_awarded ?? 0,
    bingosAwarded: row.bingos_awarded ?? 0,
  };
}

export function toRow(game: BingoGame, version: number): Omit<GameRow, 'id'> {
  return {
    players_count: game.playersCount,
    drawn_numbers: game.drawnNumbers,
    status: game.status,
    claim: game.claim,
    max_lines: game.maxLines,
    max_bingos: game.maxBingos,
    lines_awarded: game.linesAwarded,
    bingos_awarded: game.bingosAwarded,
    version,
  };
}