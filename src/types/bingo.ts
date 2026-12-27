export type GameStatus = 'waiting' | 'playing' | 'paused' | 'finished';

export type PrizeType = 'line' | 'bingo';

export interface Claim {
  type: PrizeType;
  confirmed: boolean; // false = se está comprobando el cartón
}

export interface BingoGame {
  playersCount: number;
  drawnNumbers: number[]; // en orden de salida; el último es el actual
  status: GameStatus;
  claim: Claim | null;
  lineAwarded: boolean;
}

export type Command =
  | { type: 'draw' | 'undo' | 'pause' | 'resume' | 'confirm' | 'reject' }
  | { type: 'claim'; prize: PrizeType }
  | { type: 'newRound' }
  | { type: 'setPlayers'; playersCount: number };

export interface CommandResult {
  error?: string;
}