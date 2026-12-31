import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { TOTAL_BALLS } from '../lib/bingo';
import type { BingoGame } from '../types/bingo';

export type SoundState = 'off' | 'on' | 'failed';

interface Props {
  game: BingoGame;
  sound: SoundState;
  onEnableSound: () => void;
}

export function ScreenHeader({ game, sound, onEnableSound }: Props) {
  return (
    <Box
      sx={{
        gridColumn: '1 / -1', display: 'flex', flexWrap: 'wrap',
        alignItems: 'center', justifyContent: 'space-between',
      }}
    >
      <Typography sx={{ fontSize: '7vmin', fontWeight: 900, letterSpacing: '1vmin', color: 'primary.main', lineHeight: 1 }}>
        BINGO
      </Typography>
      {sound === 'on' ? (
        <Typography sx={{ fontSize: '2.5vmin', opacity: 0.6 }}>Sonido activado</Typography>
      ) : (
        // Con el foco puesto, basta con pulsar OK en el mando
        <Button
          variant="contained" autoFocus disableFocusRipple onClick={onEnableSound}
          sx={{ fontSize: '3vmin', px: '4vmin', '&:focus': { outline: '0.6vmin solid #fff' } }}
        >
          {sound === 'failed' ? 'No se pudo activar. Reintentar' : 'Activar sonido'}
        </Button>
      )}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', '& > *': { ml: '1.5vmin', my: '0.4vmin' } }}>
        <Stat label="Jugadores" value={game.playersCount} />
        {game.maxLines > 0 && <Stat label="Líneas" value={`${game.linesAwarded} / ${game.maxLines}`} />}
        <Stat label="Bingos" value={`${game.bingosAwarded} / ${game.maxBingos}`} />
        <Stat label="Bolas" value={`${game.drawnNumbers.length} / ${TOTAL_BALLS}`} />
      </Box>
    </Box>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <Box sx={{ bgcolor: 'background.paper', borderRadius: '10vmin', px: '2.4vmin', py: '0.8vmin' }}>
      <Typography sx={{ fontSize: '2.8vmin' }}>
        {label} <Box component="strong" sx={{ color: 'primary.main', ml: '1vmin' }}>{value}</Box>
      </Typography>
    </Box>
  );
}
