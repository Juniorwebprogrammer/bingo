'use client';

import { useEffect, useRef } from 'react';
import { BOWLING_SECONDS } from '../lib/timings';
import type { BingoGame } from '../types/bingo';

/** Saca una bola cada `seconds` mientras la partida siga activa. null = desactivado. */
export function useAutoDraw(game: BingoGame | null, seconds: number | null, draw: () => void): void {
  const drawRef = useRef(draw);
  useEffect(() => {
    drawRef.current = draw;
  });

  const isActive = game?.status === 'playing' || game?.status === 'waiting';
  const count = game?.drawnNumbers.length ?? 0;

  // Tras un bingo, la pantalla aún está con los bolos cuando se reanuda la partida
  const extraSeconds = useRef(0);
  const isBingoClaim = game?.claim?.type === 'bingo';
  useEffect(() => {
    if (isBingoClaim) extraSeconds.current = BOWLING_SECONDS;
  }, [isBingoClaim]);

  useEffect(() => {
    if (!seconds || !isActive) return;
    const timer = setTimeout(() => {
      extraSeconds.current = 0;
      drawRef.current();
    }, (seconds + extraSeconds.current) * 1000);
    return () => clearTimeout(timer);
  }, [seconds, isActive, count]);

  useWakeLock(seconds !== null);
}

// Evita que el móvil se apague en modo automático
function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;

    let lock: WakeLockSentinel | undefined;
    let cancelled = false;
    const request = async () => {
      if (document.visibilityState !== 'visible') return;
      const sentinel = await navigator.wakeLock.request('screen').catch(() => undefined);
      if (cancelled) void sentinel?.release();
      else lock = sentinel;
    };
    void request();
    document.addEventListener('visibilitychange', request);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', request);
      void lock?.release();
    };
  }, [active]);
}