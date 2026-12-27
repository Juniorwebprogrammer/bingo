'use client';

import { useEffect, useRef } from 'react';
import { ballPhrase, say } from '../lib/speech';
import type { BingoGame } from '../types/bingo';

/** Canta cada bola nueva y los avisos de línea y bingo. */
export function useAnnouncer(game: BingoGame | null, enabled: boolean): void {
  const previous = useRef<BingoGame | null>(null);

  useEffect(() => {
    if (!game) return;
    const phrase = previous.current ? getPhrase(previous.current, game) : null;
    previous.current = game;
    if (enabled && phrase) say(phrase);
  }, [game, enabled]);
}

function getPhrase(before: BingoGame, now: BingoGame): string | null {
  return getClaimPhrase(before, now) ?? getBallPhrase(before, now);
}

function getClaimPhrase(before: BingoGame, now: BingoGame): string | null {
  const { claim } = now;
  if (!claim) return null;

  const isSame = before.claim?.type === claim.type && before.claim.confirmed === claim.confirmed;
  if (isSame) return null;

  const name = claim.type === 'line' ? 'línea' : 'bingo';
  return claim.confirmed ? `¡${name} correcto!` : `Han cantado ${name}. Comprobando`;
}

// Solo al añadirse una bola: ni al deshacer ni al recargar
function getBallPhrase(before: BingoGame, now: BingoGame): string | null {
  const isNewBall = now.drawnNumbers.length === before.drawnNumbers.length + 1;
  return isNewBall ? ballPhrase(now.drawnNumbers.at(-1)!) : null;
}