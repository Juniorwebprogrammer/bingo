import Box from '@mui/material/Box';
import { PORTRAIT } from '../../lib/layout';
import { drop, roll, shadow, shockwave } from './animations';

export const DROP_SECONDS = 1.8;

const SIZE = { width: '30vmin', height: '30vmin', [PORTRAIT]: { width: '24vmin', height: '24vmin' } };
const CENTERED = { display: 'flex', alignItems: 'center', justifyContent: 'center' };

/** La bola cae desde arriba, rebota y se asienta, al estilo de los juegos de consola. */
export function DroppingBall({ number }: { number?: number }) {
  return (
    <Box data-testid="dropping-ball" sx={{ position: 'relative', ...SIZE, mb: '3vmin', flexShrink: 0 }}>
      <Box
        aria-hidden
        sx={{
          position: 'absolute', bottom: '-3vmin', left: '10%', width: '80%', height: '6vmin', borderRadius: '50%',
          background: 'radial-gradient(closest-side, rgba(0,0,0,0.9), transparent)',
          animation: `${shadow} ${DROP_SECONDS}s ease-in-out both`,
        }}
      />
      {/* Onda del primer golpe */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute', bottom: '-4vmin', left: 0, width: '100%', height: '8vmin', borderRadius: '50%',
          border: '0.7vmin solid #ffca28', opacity: 0,
          animation: `${shockwave} 0.6s ease-out ${DROP_SECONDS * 0.38}s forwards`,
        }}
      />
      {/* Fuera: caída y aplastamiento. Dentro: giro */}
      <Box sx={{ position: 'relative', height: '100%', transformOrigin: 'bottom', animation: `${drop} ${DROP_SECONDS}s both` }}>
        <Box
          sx={{
            ...CENTERED, width: '100%', height: '100%', borderRadius: '50%',
            background: 'radial-gradient(circle at 32% 28%, #fff4b8, #ffca28 42%, #a87400)',
            boxShadow: 'inset -1.5vmin -2vmin 4vmin rgba(90,50,0,0.45)',
            animation: `${roll} ${DROP_SECONDS}s ease-out both`,
          }}
        >
          <Box
            sx={{
              ...CENTERED, width: '64%', height: '64%', borderRadius: '50%', bgcolor: '#fffdf5', color: '#141033',
              fontSize: '10vmin', [PORTRAIT]: { fontSize: '8vmin' }, fontWeight: 900,
            }}
          >
            {number ?? '?'}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
