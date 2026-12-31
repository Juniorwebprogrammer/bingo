import Box from '@mui/material/Box';
import { PORTRAIT } from '../../lib/layout';
import { draw, popIn } from './animations';

const PATHS = {
  ok: ['M28 52 L44 68 L74 34'],
  no: ['M32 32 L68 68', 'M68 32 L32 68'],
};

const COLORS = { ok: '#2eb872', no: '#e5484d' };

/** Círculo con un ✓ o una ✗ que se dibuja trazo a trazo. */
export function ResultMark({ result }: { result: 'ok' | 'no' }) {
  return (
    <Box
      component="svg" viewBox="0 0 100 100" role="img" aria-label={result === 'ok' ? 'Correcto' : 'Incorrecto'}
      sx={{
        position: 'relative', width: '28vmin', height: '28vmin', flexShrink: 0, animation: `${popIn} 0.5s ease-out both`,
        [PORTRAIT]: { width: '24vmin', height: '24vmin' },
      }}
    >
      <circle cx="50" cy="50" r="48" fill={COLORS[result]} />
      {PATHS[result].map((path, index) => (
        <Box
          component="path" key={path} d={path} pathLength={1}
          sx={{
            fill: 'none', stroke: '#fff', strokeWidth: 11, strokeLinecap: 'round', strokeLinejoin: 'round',
            strokeDasharray: 1, animation: `${draw} 0.35s ease-out ${0.4 + index * 0.25}s both`,
          }}
        />
      ))}
    </Box>
  );
}
