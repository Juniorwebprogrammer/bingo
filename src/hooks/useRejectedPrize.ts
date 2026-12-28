'use client';

import { useEffect, useState } from 'react';
import { getRejectedPrize } from '../lib/announce';
import { BOWLING_SECONDS } from '../lib/timings';
import type { BingoGame, PrizeType } from '../types/bingo';

export const REJECTED_MILLISECONDS = 4500;

/** El bingo suma lo que tarda la bola en pasar de largo. */
export function rejectedMilliseconds(prize: PrizeType): number {
  return REJECTED_MILLISECONDS + (prize === 'bingo' ? BOWLING_SECONDS * 1000 : 0);
}

/**
 * La partida no guarda los rechazos (solo se borra el canto), así que se deducen
 * comparando con el estado anterior. Se olvida solo, o antes si la partida avanza.
 */
export function useRejectedPrize(game: BingoGame): PrizeType | null {
  const [seen, setSeen] = useState(game);
  const [rejected, setRejected] = useState<PrizeType | null>(null);

  // Ajuste durante el render: https://react.dev/learn/you-might-not-need-an-effect
  if (game !== seen) {
    setSeen(game);
    const next = getRejectedPrize(seen, game);
    if (next) setRejected(next);
    else if (hasMovedOn(seen, game)) setRejected(null);
  }

  useEffect(() => {
    if (!rejected) return;
    const timer = setTimeout(() => setRejected(null), rejectedMilliseconds(rejected));
    return () => clearTimeout(timer);
  }, [rejected]);

  return rejected;
}

function hasMovedOn(before: BingoGame, now: BingoGame): boolean {
  return now.claim !== null || now.status !== 'playing' || now.drawnNumbers.length !== before.drawnNumbers.length;
}
