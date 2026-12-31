import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TOTAL_BALLS } from '../src/lib/bingo';
import type { Clip } from '../src/lib/speech';
import { BOWLING_SECONDS } from '../src/lib/timings';

const sources: { stop: ReturnType<typeof vi.fn>; start: ReturnType<typeof vi.fn> }[] = [];
const contexts: FakeContext[] = [];
const fetchMock = vi.fn();
let unlocks = true;

class FakeContext {
  state = 'suspended';
  destination = {};
  constructor() {
    contexts.push(this);
  }
  resume() {
    if (!unlocks) return new Promise<void>(() => {}); // así se porta un navegador que bloquea
    this.state = 'running';
    return Promise.resolve();
  }
  decodeAudioData = async (data: ArrayBuffer) => data;
  createBufferSource() {
    const source = { buffer: null, connect: vi.fn(), stop: vi.fn(), start: vi.fn() };
    sources.push(source);
    return source;
  }
}

const response = () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) });

beforeEach(() => {
  vi.resetModules();
  sources.length = 0;
  contexts.length = 0;
  unlocks = true;
  fetchMock.mockReset().mockImplementation(async () => response());
  vi.stubGlobal('AudioContext', FakeContext);
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('reproducir', () => {
  it('usa un solo contexto y corta el audio anterior', async () => {
    const { play } = await import('../src/lib/speech');
    await play('sound-on');
    await play(22);

    expect(contexts).toHaveLength(1);
    expect(fetchMock).toHaveBeenLastCalledWith('/audio/22.mp3');
    expect(sources[0].stop).toHaveBeenCalled();
    expect(sources[1].start).toHaveBeenCalled();
  });

  it('uno que tarda en cargar no pisa a otro pedido después', async () => {
    let finishSlow = () => {};
    fetchMock.mockImplementationOnce(() => new Promise((resolve) => (finishSlow = () => resolve(response()))));
    const { play } = await import('../src/lib/speech');
    const slow = play(1);
    await play(2);
    finishSlow();
    await slow;

    expect(sources).toHaveLength(1);
  });

  it('avisa si el navegador lo bloquea', async () => {
    vi.useFakeTimers();
    unlocks = false;
    const { play } = await import('../src/lib/speech');
    const result = play('sound-on');
    await vi.advanceTimersByTimeAsync(1000);

    expect(await result).toBe(false);
    expect(sources).toHaveLength(0);
  });

  it('avisa si no se puede descargar', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    fetchMock.mockResolvedValue({ ok: false, status: 404 });
    const { play } = await import('../src/lib/speech');

    expect(await play(1)).toBe(false);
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
