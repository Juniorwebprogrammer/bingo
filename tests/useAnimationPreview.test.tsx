// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PREVIEW_MILLISECONDS, useAnimationPreview } from '../src/hooks/useAnimationPreview';
import { onPreviewRequest } from '../src/lib/preview';
import { play } from '../src/lib/speech';
import { drawNumber, startClaim } from '../src/lib/bingo';
import { BOWLING_SECONDS } from '../src/lib/timings';
import { gameWith } from './helpers';

vi.mock('../src/lib/preview', () => ({ onPreviewRequest: vi.fn() }));
vi.mock('../src/lib/speech', () => ({ play: vi.fn() }));

let request = () => {};

beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(play).mockReset();
  vi.mocked(onPreviewRequest).mockImplementation((callback) => {
    request = callback;
    return () => {};
  });
});
afterEach(() => vi.useRealTimers());

const playing = gameWith({ drawnNumbers: [10] });

function preview(game = playing) {
  const view = renderHook((current) => useAnimationPreview(current, true), { initialProps: game });
  act(() => request());
  return view;
}

describe('prueba de animaciones', () => {
  it('recorre línea, bingo válido y bingo no válido, y termina', () => {
    const { result } = preview();
    const seen = [result.current?.claim];
    for (const milliseconds of [3500, 3500, 3500, BOWLING_SECONDS * 1000 + 3500, 3500]) {
      act(() => vi.advanceTimersByTime(milliseconds));
      seen.push(result.current?.claim);
    }

    expect(seen).toEqual([
      { type: 'line', confirmed: false }, { type: 'line', confirmed: true },
      { type: 'bingo', confirmed: false }, { type: 'bingo', confirmed: true },
      { type: 'bingo', confirmed: false }, null,
    ]);
    expect(vi.mocked(play).mock.calls.flat()).toEqual(['line-check', 'line-ok', 'bingo-check', 'bingo-ok', 'bingo-check', 'bingo-no']);

    act(() => vi.advanceTimersByTime(PREVIEW_MILLISECONDS));
    expect(result.current).toBeNull();
  });

  it('no empieza si hay un canto de verdad', () => {
    expect(preview(startClaim(playing, 'line')).result.current).toBeNull();
  });

  it.each([
    ['alguien canta', startClaim(playing, 'line')],
    ['sale una bola', drawNumber(playing)],
  ])('se corta si %s', (_, next) => {
    const view = preview();
    view.rerender(next);
    expect(view.result.current).toBeNull();
  });
});
