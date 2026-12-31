// @vitest-environment jsdom
import { act, render } from '@testing-library/react';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { KeepAwake } from '../src/components/KeepAwake';

const play = vi.fn(async () => {});

beforeEach(() => {
  vi.useFakeTimers();
  play.mockClear();
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(play);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it('reproduce en bucle y sin sonido un vídeo que existe', () => {
  const video = render(<KeepAwake />).container.querySelector('video')!;

  expect(video.muted).toBe(true);
  expect(video.loop).toBe(true);
  expect(play).toHaveBeenCalled();
  expect(existsSync(resolve(__dirname, `../public${video.getAttribute('src')}`))).toBe(true);
});

it('vuelve a intentarlo si el televisor lo para', () => {
  render(<KeepAwake />);
  play.mockClear();

  act(() => vi.advanceTimersByTime(10_000));
  expect(play).toHaveBeenCalledOnce();
});
