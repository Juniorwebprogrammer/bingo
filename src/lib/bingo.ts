import type { BingoGame, Limits, PrizeType } from '../types/bingo';

export const TOTAL_BALLS = 90;
export const MAX_PRIZES = 20;

/** Cuánto se favorecen las decenas atrasadas al sacar bola. Con 0 es azar puro. */
const BALANCE = 0;

export function createGame(playersCount: number, limits: Limits = { maxLines: 1, maxBingos: 1 }): BingoGame {
  return {
    playersCount,
    maxLines: limits.maxLines,
    maxBingos: limits.maxBingos,
    drawnNumbers: [],
    status: 'waiting',
    claim: null,
    linesAwarded: 0,
    bingosAwarded: 0,
  };
}

export function drawNumber(game: BingoGame, random = Math.random): BingoGame {
  if (!canDraw(game)) return game;

  const ball = pickBalanced(getRemainingNumbers(game), random);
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
  const linesAwarded = game.linesAwarded + (type === 'line' ? 1 : 0);
  const bingosAwarded = game.bingosAwarded + (type === 'bingo' ? 1 : 0);
  const isOver = type === 'bingo' && bingosAwarded >= game.maxBingos;

  return { ...game, claim: { type, confirmed: true }, linesAwarded, bingosAwarded, status: isOver ? 'finished' : 'paused' };
}

export function rejectClaim(game: BingoGame): BingoGame {
  if (!game.claim || game.claim.confirmed) return game;

  return { ...game, status: 'playing', claim: null };
}

/**
 * Cambia cuántos premios hay, sin bajar de los ya dados ni anular el que se está comprobando.
 * Si la ronda había terminado y se añaden bingos, se puede reanudar.
 */
export function setLimits(game: BingoGame, { maxLines, maxBingos }: Limits): BingoGame {
  const isCheckingLine = game.claim?.type === 'line' && !game.claim.confirmed;
  const minLines = game.linesAwarded + (isCheckingLine ? 1 : 0);
  const minBingos = game.status === 'finished' ? game.bingosAwarded : game.bingosAwarded + 1;

  const next = {
    ...game,
    maxLines: clamp(maxLines, minLines, MAX_PRIZES),
    maxBingos: clamp(maxBingos, Math.max(1, minBingos), MAX_PRIZES),
  };
  const reopens = game.status === 'finished' && next.maxBingos > game.bingosAwarded;
  return reopens ? { ...next, status: 'paused' } : next;
}

export function canClaim(game: BingoGame, type: PrizeType): boolean {
  const isRunning = game.status === 'playing' || game.status === 'paused';
  return isRunning && !game.claim && prizesLeft(game, type) > 0;
}

export function prizesLeft(game: BingoGame, type: PrizeType): number {
  return type === 'line' ? game.maxLines - game.linesAwarded : game.maxBingos - game.bingosAwarded;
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

function clamp(value: number, min: number, max: number): number {
  const whole = Number.isFinite(value) ? Math.trunc(value) : min;
  return Math.min(max, Math.max(min, whole));
}

function getRemainingNumbers(game: BingoGame): number[] {
  const drawn = new Set(game.drawnNumbers);
  const all = Array.from({ length: TOTAL_BALLS }, (_, i) => i + 1);
  return all.filter((n) => !drawn.has(n));
}

/**
 * Sorteo repartido: con azar puro salen rachas de una misma decena. Aquí una bola pesa
 * menos cuanto más vacía está ya su decena, pero todas las que quedan pueden salir.
 */
function pickBalanced(numbers: number[], random: () => number): number {
  const left = new Map<number, number>();
  for (const n of numbers) left.set(columnOf(n), (left.get(columnOf(n)) ?? 0) + 1);
  const weights = numbers.map((n) => (left.get(columnOf(n))! / columnSize(columnOf(n))) ** BALANCE);

  let target = random() * weights.reduce((total, weight) => total + weight, 0);
  const index = weights.findIndex((weight) => (target -= weight) < 0);
  return numbers.at(index)!; // -1 (error de redondeo) es la última
}

// Las columnas del cartón: 1-9, 10-19, …, 70-79 y 80-90
function columnOf(n: number): number {
  return Math.min(8, Math.floor(n / 10));
}

function columnSize(column: number): number {
  if (column === 0) return 9;
  return column === 8 ? 11 : 10;
}

function addBall(game: BingoGame, ball: number): BingoGame {
  return { ...game, drawnNumbers: [...game.drawnNumbers, ball], status: 'playing' };
}