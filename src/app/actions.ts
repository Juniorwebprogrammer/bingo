'use server';

import { createClient } from '@supabase/supabase-js';
import * as bingo from '../lib/bingo';
import { GAME_ID, toGame, toRow, type GameRow } from '../lib/gameRow';
import type { BingoGame, Command, CommandResult } from '../types/bingo';

const MIGRATION_PENDING = 'Falta actualizar la base de datos: ejecuta supabase/migrations/001_limites_de_premios.sql';

// Devolvemos { error } en vez de lanzar: en producción Next oculta el mensaje de las excepciones
export async function sendCommand(pin: string, command: Command): Promise<CommandResult> {
  if (!isValidPin(pin)) return { error: 'PIN incorrecto' };

  try {
    const row = await readRow();
    if (!('max_lines' in row)) return { error: MIGRATION_PENDING };

    await saveGame(applyCommand(toGame(row), command), row.version);
    return {};
  } catch (error) {
    console.error(error);
    return { error: 'No se pudo guardar. Revisa la conexión con Supabase.' };
  }
}

export async function checkPin(pin: string): Promise<boolean> {
  return isValidPin(pin);
}

function isValidPin(pin: string): boolean {
  return Boolean(process.env.ADMIN_PIN) && pin === process.env.ADMIN_PIN;
}

function db() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
  ).from('bingo_games');
}

async function readRow(): Promise<GameRow> {
  const { data, error } = await db().select('*').eq('id', GAME_ID).single();
  if (error) throw new Error(error.message);
  return data as GameRow;
}

function applyCommand(game: BingoGame, command: Command): BingoGame {
  switch (command.type) {
    case 'draw': return bingo.drawNumber(game);
    case 'undo': return bingo.undoLastDraw(game);
    case 'pause': return bingo.pause(game);
    case 'resume': return bingo.resume(game);
    case 'claim': return bingo.startClaim(game, command.prize);
    case 'confirm': return bingo.confirmClaim(game);
    case 'reject': return bingo.rejectClaim(game);
    case 'newRound': return bingo.createGame(game.playersCount, game);
    case 'setLimits': return bingo.setLimits(game, command);
    case 'setPlayers': return { ...game, playersCount: Math.max(1, command.playersCount) };
  }
}

// Solo guarda si nadie ha cambiado la partida desde que la leímos (evita dobles toques)
async function saveGame(game: BingoGame, readVersion: number): Promise<void> {
  const { error } = await db()
    .update(toRow(game, readVersion + 1))
    .eq('id', GAME_ID)
    .eq('version', readVersion);
  if (error) throw new Error(error.message);
}