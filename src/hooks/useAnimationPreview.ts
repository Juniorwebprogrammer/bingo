'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { onPreviewRequest } from '../lib/preview';
import { play, type Clip } from '../lib/speech';
import { BOWLING_SECONDS } from '../lib/timings';
import type { BingoGame, PrizeType } from '../types/bingo';
import { rejectedMilliseconds } from './useRejectedPrize';

interface Step {
  clip: Clip;
  milliseconds: number;
  apply: (game: BingoGame) => BingoGame;
}

const checking = (prize: PrizeType): Step => ({
  clip: `${prize}-check`, milliseconds: 3500,
  apply: (game) => ({ ...game, status: 'paused', claim: { type: prize, confirmed: false } }),
});

// Una línea y un bingo que salen bien, y un bingo que no, para ver todas las animaciones
const STEPS: Step[] = [
  checking('line'),
  {
    clip: 'line-ok', milliseconds: 3500,
    apply: (game) => ({
      ...game, status: 'paused', claim: { type: 'line', confirmed: true },
      linesAwarded: game.linesAwarded + 1, maxLines: Math.max(game.maxLines, game.linesAwarded + 1),
    }),
  },
  checking('bingo'),
  {
    clip: 'bingo-ok', milliseconds: BOWLING_SECONDS * 1000 + 3500,
    apply: (game) => ({
      ...game, status: 'paused', claim: { type: 'bingo', confirmed: true },
      bingosAwarded: game.bingosAwarded + 1, maxBingos: Math.max(game.maxBingos, game.bingosAwarded + 1),
    }),
  },
  checking('bingo'),
  {
    clip: 'bingo-no', milliseconds: rejectedMilliseconds('bingo'),
    apply: (game) => ({ ...game, status: 'playing', claim: null }),
  },
];

export const PREVIEW_MILLISECONDS = STEPS.reduce((total, step) => total + step.milliseconds, 0);

/**
 * Partida inventada que enseñar mientras dura la prueba, o null.
 * La partida real manda: si alguien canta o sale una bola, la prueba se corta.
 */
export function useAnimationPreview(game: BingoGame | null, soundEnabled: boolean): BingoGame | null {
  const [run, setRun] = useState<{ step: number; balls: number } | null>(null);
  const latest = useRef(game);
  useEffect(() => {
    latest.current = game;
  });

  useEffect(
    () =>
      onPreviewRequest(() => {
        const current = latest.current;
        if (current && !current.claim) setRun({ step: 0, balls: current.drawnNumbers.length });
      }),
    [],
  );

  const isStale = run !== null && (game === null || game.claim !== null || game.drawnNumbers.length !== run.balls);
  if (isStale) setRun(null);

  useEffect(() => {
    if (!run) return;
    const { clip, milliseconds } = STEPS[run.step];
    if (soundEnabled) void play(clip);

    const next = run.step + 1 < STEPS.length ? { ...run, step: run.step + 1 } : null;
    const timer = setTimeout(() => setRun(next), milliseconds);
    return () => clearTimeout(timer);
  }, [run, soundEnabled]);

  // Memorizado: el cartel compara la partida por identidad para detectar rechazos
  return useMemo(() => (run && game && !isStale ? STEPS[run.step].apply(game) : null), [run, game, isStale]);
}
