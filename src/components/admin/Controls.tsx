'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { sendCommand } from '../../app/actions';
import { useAutoDraw } from '../../hooks/useAutoDraw';
import { useGame } from '../../hooks/useGame';
import type { BingoGame, Command } from '../../types/bingo';
import { ClaimPanel } from './ClaimPanel';

type Send = (command: Command) => void;

export function Controls({ pin }: { pin: string }) {
  const game = useGame();
  const { send, busy, error } = useCommands(pin);
  const [seconds, setSeconds] = useState<number | null>(null);
  useAutoDraw(game, seconds, () => send({ type: 'draw' }));

  if (!game) return <Typography sx={{ p: 3 }}>Conectando…</Typography>;

  const isChecking = game.claim !== null && !game.claim.confirmed;

  return (
    <Stack spacing={2} sx={{ p: 2, maxWidth: 480, mx: 'auto' }}>
      {error && <Alert severity="error">{error}</Alert>}
      <Summary game={game} />
      {isChecking
        ? <ClaimPanel game={game} busy={busy} send={send} />
        : <PlayButtons game={game} busy={busy} send={send} />}
      <TextField select label="Modo automático" value={seconds ?? 0}
        onChange={(e) => setSeconds(Number(e.target.value) || null)}>
        <MenuItem value={0}>Desactivado</MenuItem>
        {[5, 8, 10, 15].map((s) => <MenuItem key={s} value={s}>Cada {s} segundos</MenuItem>)}
      </TextField>
      <Players game={game} busy={busy} send={send} />
      <Button color="error" disabled={busy} onClick={() => {
        if (!window.confirm('¿Empezar una ronda nueva?')) return;
        setSeconds(null);
        send({ type: 'newRound' });
      }}>
        Nueva ronda
      </Button>
    </Stack>
  );
}

function useCommands(pin: string) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const send: Send = async (command) => {
    setBusy(true);
    try {
      setError((await sendCommand(pin, command)).error);
    } catch {
      setError('Sin conexión');
    } finally {
      setBusy(false);
    }
  };

  return { send, busy, error };
}

function Summary({ game }: { game: BingoGame }) {
  return (
    <Stack sx={{ alignItems: 'center' }}>
      <Typography sx={{ fontSize: 96, fontWeight: 900, lineHeight: 1 }}>
        {game.drawnNumbers.at(-1) ?? '–'}
      </Typography>
      <Typography color="text.secondary">
        Últimas: {game.drawnNumbers.slice(-10).reverse().join(', ') || 'ninguna'}
      </Typography>
    </Stack>
  );
}

function PlayButtons({ game, busy, send }: { game: BingoGame; busy: boolean; send: Send }) {
  const { status, claim, lineAwarded, drawnNumbers } = game;
  const canSing = !busy && !claim && (status === 'playing' || status === 'paused');

  return (
    <>
      <Button variant="contained" sx={{ py: 4, fontSize: 28 }}
        disabled={busy || status === 'paused' || status === 'finished' || drawnNumbers.length === 90}
        onClick={() => send({ type: 'draw' })}>
        Sacar bola
      </Button>
      <Button variant="outlined" size="large" disabled={busy || status === 'waiting' || status === 'finished'}
        onClick={() => send({ type: status === 'paused' ? 'resume' : 'pause' })}>
        {status === 'paused' ? 'Reanudar' : 'Pausar'}
      </Button>
      <Stack direction="row" spacing={2}>
        <Button fullWidth variant="contained" color="info" size="large" disabled={!canSing || lineAwarded}
          onClick={() => send({ type: 'claim', prize: 'line' })}>
          Línea
        </Button>
        <Button fullWidth variant="contained" color="success" size="large" disabled={!canSing}
          onClick={() => send({ type: 'claim', prize: 'bingo' })}>
          Bingo
        </Button>
      </Stack>
      <Button disabled={busy || claim !== null || drawnNumbers.length === 0}
        onClick={() => send({ type: 'undo' })}>
        Deshacer última bola
      </Button>
    </>
  );
}

function Players({ game, busy, send }: { game: BingoGame; busy: boolean; send: Send }) {
  const change = (delta: number) =>
    send({ type: 'setPlayers', playersCount: game.playersCount + delta });

  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'center' }}>
      <Button variant="outlined" disabled={busy || game.playersCount <= 1} onClick={() => change(-1)}>−</Button>
      <Typography>Jugadores: {game.playersCount}</Typography>
      <Button variant="outlined" disabled={busy} onClick={() => change(1)}>+</Button>
    </Stack>
  );
}