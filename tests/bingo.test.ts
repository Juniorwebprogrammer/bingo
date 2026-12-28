import { describe, expect, it } from 'vitest';
import * as bingo from '../src/lib/bingo';
import type { BingoGame, PrizeType } from '../src/types/bingo';
import { gameWith } from './helpers';

describe('sacar bolas', () => {
  it('saca las 90 sin repetir y luego no saca más', () => {
    let game = bingo.createGame(4);
    for (let i = 0; i < bingo.TOTAL_BALLS; i++) game = bingo.drawNumber(game);

    expect(new Set(game.drawnNumbers).size).toBe(90);
    expect(Math.min(...game.drawnNumbers)).toBe(1);
    expect(Math.max(...game.drawnNumbers)).toBe(90);
    expect(bingo.drawNumber(game)).toBe(game);
  });

  it.each(['paused', 'finished'] as const)('no saca con la partida en %s', (status) => {
    const game = gameWith({ status });
    expect(bingo.drawNumber(game)).toBe(game);
  });

  it('deshace la última, salvo que haya un premio cantado', () => {
    const game = gameWith({ drawnNumbers: [5, 9] });
    expect(bingo.undoLastDraw(game).drawnNumbers).toEqual([5]);

    const claimed = bingo.startClaim(game, 'line');
    expect(bingo.undoLastDraw(claimed)).toBe(claimed);
  });
});

describe('línea y bingo', () => {
  it('al cantar se para la partida', () => {
    const game = bingo.startClaim(gameWith(), 'line');
    expect(game).toMatchObject({ status: 'paused', claim: { type: 'line', confirmed: false } });
  });

  it('por defecto hay una sola línea por ronda', () => {
    const awarded = bingo.confirmClaim(bingo.startClaim(gameWith(), 'line'));
    const resumed = bingo.resume(awarded);

    expect(resumed).toMatchObject({ status: 'playing', claim: null, linesAwarded: 1 });
    expect(bingo.startClaim(resumed, 'line')).toBe(resumed);
  });

  it('un bingo válido termina la ronda', () => {
    const game = bingo.confirmClaim(bingo.startClaim(gameWith(), 'bingo'));
    expect(game.status).toBe('finished');
  });

  it('si no es válido se sigue jugando', () => {
    const game = bingo.rejectClaim(bingo.startClaim(gameWith(), 'bingo'));
    expect(game).toMatchObject({ status: 'playing', claim: null });
  });

  it('dice qué números del cartón no han salido', () => {
    expect(bingo.getMissingNumbers(gameWith({ drawnNumbers: [1, 2] }), [1, 3, 4])).toEqual([3, 4]);
  });
});

/** Canta, da por válido el premio y reanuda. */
function award(game: BingoGame, type: PrizeType): BingoGame {
  return bingo.resume(bingo.confirmClaim(bingo.startClaim(game, type)));
}

describe('varios premios por ronda', () => {
  it('reparte tantas líneas como se hayan configurado', () => {
    const afterTwo = award(award(gameWith({ maxLines: 2 }), 'line'), 'line');

    expect(afterTwo.linesAwarded).toBe(2);
    expect(bingo.canClaim(afterTwo, 'line')).toBe(false);
    expect(bingo.canClaim(afterTwo, 'bingo')).toBe(true);
  });

  it('solo el último bingo termina la ronda', () => {
    const afterOne = award(gameWith({ maxBingos: 2 }), 'bingo');
    expect(afterOne.status).toBe('playing');
    expect(award(afterOne, 'bingo').status).toBe('finished');
  });

  it('sin líneas configuradas no se puede cantar línea', () => {
    expect(bingo.canClaim(gameWith({ maxLines: 0 }), 'line')).toBe(false);
  });

  it('no deja bajar de los premios dados ni anular el que se comprueba', () => {
    const awarded = award(gameWith({ maxLines: 3, maxBingos: 3 }), 'line');
    const checking = bingo.startClaim(awarded, 'line');

    expect(bingo.setLimits(checking, { maxLines: 0, maxBingos: 0 })).toMatchObject({ maxLines: 2, maxBingos: 1 });
  });

  it('ignora valores imposibles', () => {
    const game = bingo.setLimits(gameWith(), { maxLines: Number.NaN, maxBingos: 999 });
    expect(game).toMatchObject({ maxLines: 0, maxBingos: bingo.MAX_PRIZES });
  });

  it('añadir un bingo reabre una ronda terminada', () => {
    const finished = bingo.confirmClaim(bingo.startClaim(gameWith(), 'bingo'));
    const reopened = bingo.setLimits(finished, { maxLines: 1, maxBingos: 2 });

    expect(reopened.status).toBe('paused');
    expect(bingo.resume(reopened).status).toBe('playing');
  });

  it('la ronda nueva conserva la configuración y pone los premios a cero', () => {
    const game = bingo.createGame(5, gameWith({ maxLines: 3, maxBingos: 2, linesAwarded: 3 }));
    expect(game).toMatchObject({ maxLines: 3, maxBingos: 2, linesAwarded: 0, bingosAwarded: 0 });
  });
});

/** Azar con semilla: el test sale igual cada vez. */
function seeded(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('reparto de las bolas', () => {
  const GAMES = 2000;
  const BALLS = 30;
  const random = seeded(1);
  const games = Array.from({ length: GAMES }, () => {
    let game = bingo.createGame(4);
    for (let i = 0; i < BALLS; i++) game = bingo.drawNumber(game, random);
    return game.drawnNumbers;
  });

  it('casi nunca se amontonan en una decena', () => {
    const lopsided = games.filter((numbers) => {
      const columns = Array<number>(9).fill(0);
      for (const n of numbers) columns[Math.min(8, Math.floor(n / 10))]++;
      return Math.max(...columns) >= 7;
    });
    // Con azar puro pasa en el 13 % de las partidas
    expect(lopsided.length / GAMES).toBeLessThan(0.01);
  });

  it('todos los números tienen las mismas opciones', () => {
    const seen = Array<number>(91).fill(0);
    for (const n of games.flat()) seen[n]++;
    const rates = seen.slice(1).map((count) => count / GAMES);

    expect(Math.min(...rates)).toBeGreaterThan(0.28);
    expect(Math.max(...rates)).toBeLessThan(0.39);
  });

  it('funciona en los extremos del azar', () => {
    expect(bingo.drawNumber(bingo.createGame(4), () => 0).drawnNumbers).toEqual([1]);
    expect(bingo.drawNumber(bingo.createGame(4), () => 0.9999999999).drawnNumbers).toEqual([90]);
  });
});
