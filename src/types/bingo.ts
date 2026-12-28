export type GameStatus = 'waiting' | 'playing' | 'paused' | 'finished';

export type PrizeType = 'line' | 'bingo';

export interface Claim {
  type: PrizeType;
  confirmed: boolean; // false = se está comprobando el cartón
}

export interface Limits {
  maxLines: number; // líneas que se reparten en cada ronda
  maxBingos: number; // con el último bingo termina la ronda
}

export interface BingoGame extends Limits {
  playersCount: number;
  drawnNumbers: number[]; // en orden de salida; el último es el actual
  status: GameStatus;
  claim: Claim | null;
  linesAwarded: number;
  bingosAwarded: number;
}

export type Command =
  | { type: 'draw' | 'undo' | 'pause' | 'resume' | 'confirm' | 'reject' }
  | { type: 'claim'; prize: PrizeType }
  | { type: 'newRound' }
  | { type: 'setPlayers'; playersCount: number }
  | ({ type: 'setLimits' } & Limits);

export interface CommandResult {
  error?: string;
}