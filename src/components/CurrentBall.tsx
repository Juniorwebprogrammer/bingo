import { keyframes } from '@emotion/react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

const pop = keyframes`
  from { transform: scale(0.6) rotate(-25deg); opacity: 0; }
  70% { transform: scale(1.05) rotate(3deg); }
  to { transform: none; opacity: 1; }
`;

const CENTERED = { display: 'flex', alignItems: 'center', justifyContent: 'center' };

/** Bola actual y las cinco anteriores. El tamaño lo marca la variable CSS --ball. */
export function CurrentBall({ drawnNumbers }: { drawnNumbers: number[] }) {
  const current = drawnNumbers.at(-1);
  const previous = drawnNumbers.slice(-6, -1).reverse();

  return (
    <Box sx={{ ...CENTERED, flexDirection: 'column', minHeight: 0 }}>
      <Box
        key={current} // al cambiar de bola se repite la animación
        sx={{
          ...CENTERED, width: 'var(--ball)', height: 'var(--ball)', borderRadius: '50%',
          background: 'radial-gradient(circle at 32% 28%, #fff4b8, #ffca28 42%, #a87400)',
          boxShadow: '0 0 8vmin rgba(255, 202, 40, 0.35)',
          animation: `${pop} 0.6s ease-out`,
          '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        }}
      >
        <Box
          sx={{
            ...CENTERED, width: '70%', height: '70%', borderRadius: '50%',
            bgcolor: '#fffdf5', color: '#141033',
          }}
        >
          <Typography sx={{ fontSize: 'calc(var(--ball) * 0.42)', fontWeight: 900, lineHeight: 1 }}>
            {current ?? '–'}
          </Typography>
        </Box>
      </Box>
      <PreviousBalls numbers={previous} />
    </Box>
  );
}

function PreviousBalls({ numbers }: { numbers: number[] }) {
  return (
    <Box
      sx={{
        display: 'flex', mt: '4vmin', minHeight: 'calc(var(--ball) * 0.17)',
        '& > * + *': { marginLeft: 'calc(var(--ball) * 0.04)' },
      }}
    >
      {numbers.map((n, index) => (
        <Box
          key={n}
          sx={{
            ...CENTERED, width: 'calc(var(--ball) * 0.17)', height: 'calc(var(--ball) * 0.17)',
            borderRadius: '50%', bgcolor: 'background.paper', border: '0.4vmin solid',
            borderColor: 'primary.main', opacity: 1 - index * 0.14,
            fontSize: 'calc(var(--ball) * 0.08)', fontWeight: 800,
          }}
        >
          {n}
        </Box>
      ))}
    </Box>
  );
}
