import Box from '@mui/material/Box';
import { TOTAL_BALLS } from '../lib/bingo';

const NUMBERS = Array.from({ length: TOTAL_BALLS }, (_, i) => i + 1);

export function TvBoard({ drawnNumbers }: { drawnNumbers: number[] }) {
  const drawn = new Set(drawnNumbers);
  const current = drawnNumbers.at(-1);

  return (
    <Box
      sx={{
        display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)',
        gridTemplateRows: 'repeat(9, 1fr)', gap: '0.3vw', height: '100%', minHeight: 0,
      }}
    >
      {NUMBERS.map((n) => (
        <Box
          key={n}
          sx={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            borderRadius: '0.4vw', fontSize: 'min(1.8vw, 4vh)', fontWeight: 700,
            bgcolor: drawn.has(n) ? 'primary.main' : '#1e1e1e',
            color: drawn.has(n) ? '#111' : '#666',
            outline: n === current ? '0.3vw solid #fff' : 'none',
          }}
        >
          {n}
        </Box>
      ))}
    </Box>
  );
}