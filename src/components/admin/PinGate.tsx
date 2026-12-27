'use client';

import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useState, type FormEvent } from 'react';
import { checkPin } from '../../app/actions';

export function PinGate({ onValid }: { onValid: (pin: string) => void }) {
  const [pin, setPin] = useState('');
  const [wrong, setWrong] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (await checkPin(pin)) onValid(pin);
    else setWrong(true);
  };

  return (
    <Stack component="form" spacing={2} sx={{ p: 3 }} onSubmit={submit}>
      <TextField
        label="PIN" type="password" value={pin} error={wrong}
        helperText={wrong ? 'PIN incorrecto' : ' '}
        onChange={(e) => setPin(e.target.value)}
        slotProps={{ htmlInput: { inputMode: 'numeric' } }}
      />
      <Button type="submit" variant="contained" size="large">Entrar</Button>
    </Stack>
  );
}