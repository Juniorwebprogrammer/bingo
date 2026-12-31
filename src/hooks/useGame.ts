'use client';

import { useEffect, useMemo, useState } from 'react';
import { GAME_ID, toGame, type GameRow } from '../lib/gameRow';
import { supabase } from '../lib/supabase';
import type { BingoGame } from '../types/bingo';

export function useGame(): BingoGame | null {
  const [row, setRow] = useState<GameRow | null>(null);

  useEffect(() => {
    const update = (next: GameRow) => setRow((prev) => newest(prev, next));
    void fetchGame(update);
    return subscribeToGame(update);
  }, []);

  return useMemo(() => (row ? toGame(row) : null), [row]);
}

function subscribeToGame(onRow: (row: GameRow) => void): () => void {
  const channel = supabase
    .channel('bingo')
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'bingo_games', filter: `id=eq.${GAME_ID}` },
      (payload) => onRow(payload.new as GameRow),
    )
    // Se relee al conectar y al reconectar, por si se perdió algún cambio
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') void fetchGame(onRow);
    });

  return () => void supabase.removeChannel(channel);
}

async function fetchGame(onRow: (row: GameRow) => void): Promise<void> {
  const { data, error } = await supabase.from('bingo_games').select('*').eq('id', GAME_ID).single();
  if (error) console.error(`Supabase: ${error.message}`);
  if (data) onRow(data as GameRow);
}

function newest(prev: GameRow | null, next: GameRow): GameRow {
  return prev && prev.version >= next.version ? prev : next;
}