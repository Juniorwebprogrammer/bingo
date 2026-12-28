// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useAutoDraw } from '../src/hooks/useAutoDraw';
import { rejectClaim, startClaim } from '../src/lib/bingo';
import { BOWLING_SECONDS } from '../src/lib/timings';
import { gameWith } from './helpers';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const playing = gameWith({ drawnNumbers: [1] });
const wait = (seconds: number) => act(() => vi.advanceTimersByTime(seconds * 1000));

function autoDraw() {
  const draw = vi.fn();
  const view = renderHook((game) => useAutoDraw(game, 5, draw), { initialProps: playing });
  return { draw, view };
}

it('saca una bola cada intervalo', () => {
  const { draw } = autoDraw();
  wait(5);
  expect(draw).toHaveBeenCalledOnce();
});

it('tras un bingo no válido espera además a que terminen los bolos', () => {
  const { draw, view } = autoDraw();
  const checking = startClaim(playing, 'bingo');
  view.rerender(checking);
  view.rerender(rejectClaim(checking));

  wait(5);
  expect(draw).not.toHaveBeenCalled();
  wait(BOWLING_SECONDS);
  expect(draw).toHaveBeenCalledOnce();
});
