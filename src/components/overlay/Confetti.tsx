import Box from '@mui/material/Box';
import { fall } from './animations';

const COLORS = ['#ffca28', '#ff5c8a', '#4dd0e1', '#7cf29a', '#ffffff', '#b388ff'];

// Reparto fijo en vez de aleatorio: el render debe ser siempre igual
export function Confetti({ pieces }: { pieces: number }) {
  return (
    <Box aria-hidden data-testid="confetti">
      {Array.from({ length: pieces }, (_, i) => (
        <Box
          key={i}
          sx={{
            position: 'absolute', top: 0, left: `${(i * 37) % 100}%`,
            width: i % 3 === 0 ? '1.8vmin' : '1.2vmin', height: '2.4vmin',
            borderRadius: i % 4 === 0 ? '50%' : '0.2vmin', bgcolor: COLORS[i % COLORS.length],
            animation: `${fall} ${2.4 + ((i * 7) % 20) / 10}s linear ${((i * 13) % 30) / 10}s infinite backwards`,
          }}
        />
      ))}
    </Box>
  );
}
