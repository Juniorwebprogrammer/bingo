import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { BingoGame } from '../types/bingo';

export function StatusOverlay({ game }: { game: BingoGame }) {
  const banner = getBanner(game);
  if (!banner) return null;

  return (
    <Box
      sx={{
        position: 'fixed', inset: 0, bgcolor: 'rgba(0,0,0,0.85)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <Typography sx={{ fontSize: '11vw', fontWeight: 900, color: 'primary.main' }}>
        {banner.title}
      </Typography>
      <Typography sx={{ fontSize: '3vw' }}>{banner.subtitle}</Typography>
    </Box>
  );
}

function getBanner({ claim, status }: BingoGame) {
  if (claim) {
    const name = claim.type === 'line' ? 'LÍNEA' : 'BINGO';
    return claim.confirmed
      ? { title: `¡${name}!`, subtitle: 'Premio confirmado' }
      : { title: `¿${name}?`, subtitle: 'Comprobando el cartón…' };
  }
  return status === 'paused' ? { title: 'PAUSA', subtitle: 'Enseguida seguimos' } : null;
}