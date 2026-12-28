'use client';

import { useEffect, useRef } from 'react';
import { getClip } from '../lib/announce';
import { play } from '../lib/speech';
import type { BingoGame } from '../types/bingo';

/** Canta cada bola nueva y los avisos de línea y bingo. */
export function useAnnouncer(game: BingoGame | null, enabled: boolean): void {
  const previous = useRef<BingoGame | null>(null);

  useEffect(() => {
    if (!game) return;
    const clip = previous.current ? getClip(previous.current, game) : null;
    previous.current = game;
    if (enabled && clip !== null) void play(clip);
  }, [game, enabled]);
}
