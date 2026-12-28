'use client';

import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import { useEffect, useState } from 'react';
import { PREVIEW_MILLISECONDS } from '../../hooks/useAnimationPreview';
import { requestPreview } from '../../lib/preview';

type State = 'ready' | 'sending' | 'sent' | 'failed';

const MESSAGES: Record<State, string> = {
  ready: 'Línea, bingo y bingo no válido. No cambia la partida',
  sending: 'Enviando…',
  sent: 'Mira la pantalla del televisor',
  failed: 'No se pudo enviar. Revisa la conexión',
};

export function PreviewButton({ disabled }: { disabled: boolean }) {
  const [state, setState] = useState<State>('ready');

  const start = async () => {
    setState('sending');
    setState((await requestPreview()) ? 'sent' : 'failed');
  };

  // Se puede repetir cuando la pantalla haya terminado
  useEffect(() => {
    if (state !== 'sent') return;
    const timer = setTimeout(() => setState('ready'), PREVIEW_MILLISECONDS);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <Stack spacing={0.5}>
      <Button variant="outlined" size="large" disabled={disabled || state === 'sending' || state === 'sent'} onClick={start}>
        Probar animación
      </Button>
      <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
        {MESSAGES[state]}
      </Typography>
    </Stack>
  );
}
