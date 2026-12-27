'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { getMissingNumbers, TOTAL_BALLS } from '../../lib/bingo';
import type { BingoGame, Command, PrizeType } from '../../types/bingo';

const NUMBERS_NEEDED: Record<PrizeType, number> = { line: 5, bingo: 15 };

interface Props {
  game: BingoGame;
  busy: boolean;
  send: (command: Command) => void;
}

/** Comprobación del cartón físico después de que alguien cante. */
export function ClaimPanel({ game, busy, send }: Props) {
  const [text, setText] = useState('');
  const type = game.claim!.type;
  const numbers = parseNumbers(text);
  const check = checkCard(game, numbers, NUMBERS_NEEDED[type]);

  return (
    <Stack spacing={2}>
      <TextField
        label={`Cartón: ${NUMBERS_NEEDED[type]} números`}
        helperText="Sepáralos con espacios"
        value={text} multiline
        onChange={(e) => setText(e.target.value)}
        slotProps={{ htmlInput: { inputMode: 'decimal' } }}
      />
      {numbers.length > 0 && <Alert severity={check.severity}>{check.message}</Alert>}
      <Button
        variant="contained" color="success" size="large"
        disabled={busy || check.severity === 'error'}
        onClick={() => send({ type: 'confirm' })}
      >
        Premio válido
      </Button>
      <Button variant="contained" color="error" size="large" disabled={busy} onClick={() => send({ type: 'reject' })}>
        No es válido, seguir
      </Button>
    </Stack>
  );
}

// Admite espacios, comas o puntos: depende del teclado del móvil
function parseNumbers(text: string): number[] {
  const values = text.split(/\D+/).filter(Boolean).map(Number);
  return [...new Set(values)].filter((n) => n >= 1 && n <= TOTAL_BALLS);
}

function checkCard(game: BingoGame, numbers: number[], needed: number) {
  const missing = getMissingNumbers(game, numbers);
  if (missing.length > 0) {
    return { severity: 'error' as const, message: `No han salido: ${missing.join(', ')}` };
  }
  if (numbers.length !== needed) {
    return { severity: 'info' as const, message: `Llevas ${numbers.length} de ${needed}` };
  }
  return { severity: 'success' as const, message: 'Todos han salido' };
}