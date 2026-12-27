'use client';

import { useEffect, useRef } from 'react';
import type { BingoGame } from '../types/bingo';

/** Saca una bola cada `seconds` mientras la partida siga activa. null = desactivado. */
export function useAutoDraw(game: BingoGame | null, seconds: number | null, draw: () => void): void {
  const drawRef = useRef(draw);
  useEffect(() => {
    drawRef.current = draw;
  });

  const isActive = game?.status === 'playing' || game?.status === 'waiting';
  const count = game?.drawnNumbers.length ?? 0;

  useEffect(() => {
    if (!seconds || !isActive) return;
    const timer = setTimeout(() => drawRef.current(), seconds * 1000);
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