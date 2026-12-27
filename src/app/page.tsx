'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { CurrentBall } from '../components/CurrentBall';
import { StatusOverlay } from '../components/StatusOverlay';
import { TvBoard } from '../components/TvBoard';
import { useAnnouncer } from '../hooks/useAnnouncer';
import { useGame } from '../hooks/useGame';
import { TOTAL_BALLS } from '../lib/bingo';
import { say } from '../lib/speech';

export default function ScreenPage() {
  const game = useGame();
  const [sound, setSound] = useState(false);
  useAnnouncer(game, sound);

  // El navegador no deja sonar nada hasta que se hace clic
  const enableSound = () => {
    setSound(true);
    say('Sonido activado');
  };

  if (!game) return <Typography sx={{ p: 4 }}>Conectando…</Typography>;

  return (
    <Box
      sx={{
        height: '100vh', overflow: 'hidden', p: '2vw', gap: '2vw',
        display: 'grid', gridTemplateColumns: '6fr 6fr', gridTemplateRows: 'auto minmax(0, 1fr)',
      }}
    >
      <Box sx={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography sx={{ fontSize: '2vw' }}>Jugadores: {game.playersCount}</Typography>
        {!sound && <Button variant="outlined" onClick={enableSound}>Activar sonido</Button>}
        <Typography sx={{ fontSize: '2vw' }}>
          Bolas: {game.drawnNumbers.length} / {TOTAL_BALLS}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0 }}>
        <CurrentBall drawnNumbers={game.drawnNumbers} />
      </Box>
      <TvBoard drawnNumbers={game.drawnNumbers} />
      <StatusOverlay game={game} />
    </Box>
  );
}