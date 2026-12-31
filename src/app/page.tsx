'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { CurrentBall } from '../components/CurrentBall';
import { KeepAwake } from '../components/KeepAwake';
import { ScreenHeader, type SoundState } from '../components/ScreenHeader';
import { StatusOverlay } from '../components/StatusOverlay';
import { TvBoard } from '../components/TvBoard';
import { useAnimationPreview } from '../hooks/useAnimationPreview';
import { useAnnouncer } from '../hooks/useAnnouncer';
import { useGame } from '../hooks/useGame';
import { PORTRAIT } from '../lib/layout';
import { play } from '../lib/speech';

export default function ScreenPage() {
  const game = useGame();
  const [sound, setSound] = useState<SoundState>('off');
  useAnnouncer(game, sound === 'on');
  const preview = useAnimationPreview(game, sound === 'on');

  // El navegador no deja sonar nada hasta que se hace clic
  const enableSound = async () => setSound((await play('sound-on')) ? 'on' : 'failed');

  if (!game) {
    return (
      <Box sx={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Box sx={{ textAlign: 'center', p: '5vmin' }}>
          <Typography sx={{ fontSize: '5vmin' }}>Conectando…</Typography>
          {/* Lo rellena BootDiagnostics si tarda demasiado */}
          <div id="boot-help" />
        </Box>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        // Margen amplio: muchos televisores recortan los bordes
        height: '100vh', overflow: 'hidden', p: '3.5vmin', gap: '3vmin',
        display: 'grid', gridTemplateColumns: 'minmax(0, 5fr) minmax(0, 7fr)',
        gridTemplateRows: 'auto minmax(0, 1fr)',
        '--ball': '58vmin',
        [PORTRAIT]: {
          gridTemplateColumns: 'minmax(0, 1fr)',
          gridTemplateRows: 'auto auto minmax(0, 1fr)',
          '--ball': '62vmin',
        },
      }}
    >
      <KeepAwake />
      <ScreenHeader game={game} sound={sound} onEnableSound={enableSound} />
      <CurrentBall drawnNumbers={game.drawnNumbers} />
      <TvBoard drawnNumbers={game.drawnNumbers} />
      <StatusOverlay key={preview ? 'preview' : 'real'} game={preview ?? game} isTest={preview !== null} />
    </Box>
  );
}
