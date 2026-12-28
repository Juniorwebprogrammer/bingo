// @vitest-environment jsdom
import { renderHook } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { useAnnouncer } from '../src/hooks/useAnnouncer';
import { play } from '../src/lib/speech';
import { gameWith } from './helpers';

vi.mock('../src/lib/speech', () => ({ play: vi.fn() }));

beforeEach(() => vi.mocked(play).mockReset());

const before = gameWith({ drawnNumbers: [1] });
const after = gameWith({ drawnNumbers: [1, 2] });

function announce(enabled: boolean) {
  const view = renderHook((game) => useAnnouncer(game, enabled), { initialProps: before });
  view.rerender(after);
}

it('canta la bola nueva con el sonido activado, no al cargar', () => {
  announce(true);
  expect(vi.mocked(play).mock.calls).toEqual([[2]]);
});

it('no suena con el sonido desactivado', () => {
  announce(false);
  expect(play).not.toHaveBeenCalled();
});
