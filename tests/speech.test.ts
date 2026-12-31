import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TOTAL_BALLS } from '../src/lib/bingo';
import type { Clip } from '../src/lib/speech';
import { BOWLING_SECONDS } from '../src/lib/timings';

const playMock = vi.fn<() => Promise<void>>();
const players: { src: string }[] = [];

class FakeAudio {
  src = '';
  play = playMock;
  constructor() {
    players.push(this);
  }
}

beforeEach(() => {
  vi.resetModules();
  players.length = 0;
  playMock.mockReset().mockResolvedValue();
  vi.stubGlobal('Audio', FakeAudio);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('reproducir', () => {
  it('reutiliza el mismo reproductor, que ya está desbloqueado', async () => {
    const { play } = await import('../src/lib/speech');
    await play('sound-on');
    await play(22);

    expect(players).toHaveLength(1);
    expect(players[0].src).toBe('/audio/22.mp3');
  });

  it('avisa si el navegador lo bloquea', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    playMock.mockRejectedValue(new DOMException('', 'NotAllowedError'));
    const { play } = await import('../src/lib/speech');

    expect(await play('sound-on')).toBe(false);
  });

  it('que otro audio lo interrumpa no es un fallo', async () => {
    playMock.mockRejectedValue(new DOMException('', 'AbortError'));
    const { play } = await import('../src/lib/speech');

    expect(await play(1)).toBe(true);
  });
});

it('existe el MP3 de todo lo que la app puede cantar', () => {
  const balls = Array.from({ length: TOTAL_BALLS }, (_, i) => i + 1);
  const clips: Clip[] = [
    ...balls, 'sound-on', 'line-check', 'line-ok', 'line-no', 'bingo-check', 'bingo-ok', 'bingo-no',
  ];
  const missing = clips.filter((clip) => !existsSync(resolve(__dirname, `../public/audio/${clip}.mp3`)));

  expect(missing).toEqual([]);
});

it.each(['bingo-ok', 'bingo-no'])('%s no adelanta el resultado de los bolos', (clip) => {
  // A 64 kbps cada segundo son 8000 bytes
  const seconds = statSync(resolve(__dirname, `../public/audio/${clip}.mp3`)).size / 8000;
  expect(seconds).toBeGreaterThan(BOWLING_SECONDS + 1);
});
