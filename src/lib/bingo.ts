import type { BingoGame, PrizeType } from '../types/bingo';

export const TOTAL_BALLS = 90;

export function createGame(playersCount: number): BingoGame {
  return {
    playersCount,
    drawnNumbers: [],
    status: 'waiting',
    claim: null,
    lineAwarded: false,
  };
}

export function drawNumber(game: BingoGame, random = Math.random): BingoGame {
  if (!canDraw(game)) return game;

  const ball = pickRandom(getRemainingNumbers(game), random);
  return addBall(game, ball);
}

export function undoLastDraw(game: BingoGame): BingoGame {
  if (game.drawnNumbers.length === 0 || game.claim) return game;

  return { ...game, drawnNumbers: game.drawnNumbers.slice(0, -1) };
}

export function pause(game: BingoGame): BingoGame {
  return game.status === 'playing' ? { ...game, status: 'paused' } : game;
}

export function resume(game: BingoGame): BingoGame {
  return game.status === 'paused' ? { ...game, status: 'playing', claim: null } : game;
}

/** Alguien canta: se para la partida mientras se comprueba el cartón. */
export function startClaim(game: BingoGame, type: PrizeType): BingoGame {
  if (!canClaim(game, type)) return game;

  return { ...game, status: 'paused', claim: { type, confirmed: false } };
}

export function confirmClaim(game: BingoGame): BingoGame {
  if (!game.claim || game.claim.confirmed) return game;

  const { type } = game.claim;
  return {
    ...game,
    claim: { type, confirmed: true },
    lineAwarded: game.lineAwarded || type === 'line',
    status: type === 'bingo' ? 'finished' : 'paused',
  };
}

export function rejectClaim(game: BingoGame): BingoGame {
  if (!game.claim || game.claim.confirmed) return game;

  return { ...game, status: 'playing', claim: null };
}

/** Números del cartón que todavía no han salido. Vacío = premio válido. */
export function getMissingNumbers(game: BingoGame, cardNumbers: number[]): number[] {
  const drawn = new Set(game.drawnNumbers);
  return cardNumbers.filter((n) => !drawn.has(n));
}

function canDraw(game: BingoGame): boolean {
  const isActive = game.status === 'waiting' || game.status === 'playing';
  return isActive && game.drawnNumbers.length < TOTAL_BALLS;
}

function canClaim(game: BingoGame, type: PrizeType): boolean {
  const isRunning = game.status === 'playing' || game.status === 'paused';
  const lineTaken = type === 'line' && game.lineAwarded;
  return isRunning && !game.claim && !lineTaken;
}

function getRemainingNumbers(game: BingoGame): number[] {
  const drawn = new Set(game.drawnNumbers);
  const all = Array.from({ length: TOTAL_BALLS }, (_, i) => i + 1);
  return all.filter((n) => !drawn.has(n));
}

function pickRandom(numbers: number[], random: () => number): number {
  return numbers[Math.floor(random() * numbers.length)];
}

function addBall(game: BingoGame, ball: number): BingoGame {
  return { ...game, drawnNumbers: [...game.drawnNumbers, ball], status: 'playing' };
}