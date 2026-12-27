import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export function CurrentBall({ drawnNumbers }: { drawnNumbers: number[] }) {
  const current = drawnNumbers.at(-1);
  const previous = drawnNumbers.slice(-6, -1).reverse();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4vh' }}>
      <Box
        sx={{
          width: '32vw', height: '32vw', maxWidth: '68vh', maxHeight: '68vh',
          borderRadius: '50%', bgcolor: 'primary.main', color: '#111',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        <Typography sx={{ fontSize: 'min(18vw, 38vh)', fontWeight: 900, lineHeight: 1 }}>
          {current ?? '–'}
        </Typography>
      </Box>
      <Typography sx={{ fontSize: '2.5vw', opacity: 0.7, minHeight: '1.5em' }}>
        {previous.join('  ·  ')}
      </Typography>
    </Box>
  );
}