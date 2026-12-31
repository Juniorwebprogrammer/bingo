import Box from '@mui/material/Box';
import { TOTAL_BALLS } from '../lib/bingo';
import { PORTRAIT } from '../lib/layout';

const NUMBERS = Array.from({ length: TOTAL_BALLS }, (_, i) => i + 1);

const STYLES = {
  pending: { bgcolor: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.45)' },
  drawn: { bgcolor: 'primary.main', color: '#141033' },
  current: { bgcolor: '#fff', color: '#141033', boxShadow: '0 0 0 0.5vmin #ffca28, 0 0 3vmin #ffca28' },
};

export function TvBoard({ drawnNumbers }: { drawnNumbers: number[] }) {
  const drawn = new Set(drawnNumbers);
  const current = drawnNumbers.at(-1);
  const getStyle = (n: number) => {
    if (n === current) return STYLES.current;
    return drawn.has(n) ? STYLES.drawn : STYLES.pending;
  };

  return (
    <Box
      sx={{
        display: 'grid', gridTemplateColumns: 'repeat(10, minmax(0, 1fr))',
        gridTemplateRows: 'repeat(9, minmax(0, 1fr))', gap: '0.9vmin', p: '1.8vmin',
        minHeight: 0, bgcolor: 'rgba(0,0,0,0.3)', borderRadius: '2.5vmin',
      }}
    >
      {NUMBERS.map((n) => (
        <Box
          key={n}
          sx={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            borderRadius: '1.2vmin', fontSize: '4.6vmin', fontWeight: 800,
            [PORTRAIT]: { fontSize: '2.6vmin' },
            ...getStyle(n),
          }}
        >
          {n}
        </Box>
      ))}
    </Box>
  );
}
