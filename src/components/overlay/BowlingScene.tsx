import { keyframes } from '@emotion/react';
import Box from '@mui/material/Box';
import { PORTRAIT } from '../../lib/layout';
import { BOWLING_SECONDS } from '../../lib/timings';
import { shockwave } from './animations';

const ROLL_SECONDS = 3.5;
const HIT_SECONDS = ROLL_SECONDS * 0.78;

// Unidad horizontal: la pista mide lo mismo en proporción en cualquier pantalla apaisada o vertical
// --u se define en la escena: 1.6vmin en apaisado y 1vmin en vertical
const u = (n: number) => `calc(var(--u) * ${n})`;
// Centrado en x (desde el centro de la pantalla) e y, para la bola
const at = (x: number, y: number, scale: number) =>
  `translate3d(calc(-50% + ${u(x)}), calc(${y}vh - 50%), 0) scale(${scale})`;

const strikeRoll = keyframes`
  0% { transform: ${at(0, 112, 1.1)}; }
  15% { transform: ${at(4, 86, 1)}; }
  48% { transform: ${at(10, 62, 0.72)}; }
  78% { transform: ${at(0, 42, 0.48)}; opacity: 1; }
  100% { transform: ${at(-4, 28, 0.3)}; opacity: 0; }
`;

// Se escora, cae al canal de la derecha y pasa de largo
const gutterRoll = keyframes`
  0% { transform: ${at(0, 112, 1.1)}; }
  18% { transform: ${at(12, 86, 1)}; }
  45% { transform: ${at(37, 72, 0.75)}; }
  70% { transform: ${at(30, 52, 0.55)}; opacity: 1; }
  100% { transform: ${at(22, 28, 0.3)}; opacity: 0; }
`;

// El número sube y reaparece por abajo: da sensación de rodar hacia el fondo
const tumble = keyframes`
  0% { transform: translateY(0) scaleY(1); }
  49% { transform: translateY(-75%) scaleY(0.15); }
  51% { transform: translateY(75%) scaleY(0.15); }
  100% { transform: translateY(0) scaleY(1); }
`;

// x respecto al centro, y de la base. Los del fondo primero para que los de delante los tapen
const PINS = [
  [-10.5, 34], [-3.5, 34], [3.5, 34], [10.5, 34],
  [-7, 37.5], [0, 37.5], [7, 37.5],
  [-3.5, 41], [3.5, 41],
  [0, 44.5],
].map(([x, y], i) => {
  const side = x === 0 ? (i % 2 ? 1 : -1) : Math.sign(x);
  return {
    x,
    y,
    fly: keyframes`
      to {
        transform: translate3d(${u(x * 2.5 + side * 8)}, ${-8 - ((i * 7) % 22)}vh, 0) rotate(${side * (160 + i * 35)}deg);
        opacity: 0;
      }
    `,
  };
});

interface Props {
  strike: boolean;
  number?: number;
  dimmed: boolean; // ya se ha visto el resultado: la pista pasa a segundo plano
}

export function BowlingScene({ strike, number, dimmed }: Props) {
  return (
    <Box
      aria-hidden data-testid="bowling" data-result={strike ? 'strike' : 'miss'}
      sx={{
        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', overflow: 'hidden',
        opacity: dimmed ? 0.3 : 1, transition: 'opacity 0.5s',
        '--u': '1.6vmin', [PORTRAIT]: { '--u': '1vmin' },
      }}
    >
      <Lane />
      {PINS.map((pin, i) => (
        <Pin key={i} x={pin.x} y={pin.y} animation={strike ? `${pin.fly} ${BOWLING_SECONDS - HIT_SECONDS}s ease-out ${HIT_SECONDS}s forwards` : 'none'} />
      ))}
      {strike && <Impact />}
      <Ball number={number} animation={`${strike ? strikeRoll : gutterRoll} ${ROLL_SECONDS}s linear both`} />
    </Box>
  );
}

// Dibujo fijo: canales, madera y tablones que convergen al fondo
function Lane() {
  return (
    <Box
      component="svg" viewBox="0 0 102 100" preserveAspectRatio="none"
      sx={{ position: 'absolute', top: '24vh', left: `calc(50% - ${u(51)})`, width: u(102), height: '76vh' }}
    >
      <polygon points="28,0 74,0 102,100 0,100" fill="#2b2a44" />
      <polygon points="33,0 69,0 93,100 9,100" fill="#c8904a" />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={33 + 3.6 * (i + 1)} y1="0" x2={9 + 8.4 * (i + 1)} y2="100" stroke="#9c6a2e" strokeWidth="0.25" />
      ))}
    </Box>
  );
}

function Pin({ x, y, animation }: { x: number; y: number; animation: string }) {
  return (
    <Box
      component="span"
      sx={{
        position: 'absolute', left: `calc(50% + ${u(x - 2.5)})`, top: `calc(${y}vh - ${u(12)})`,
        width: u(5), height: u(12), display: 'block', animation,
      }}
    >
      <svg viewBox="0 0 50 120" width="100%" height="100%">
        <path
          d="M25 2C15 2 12 14 15 24C18 34 18 40 14 50C4 70 2 92 14 118H36C48 92 46 70 36 50C32 40 32 34 35 24C38 14 35 2 25 2Z"
          fill="#fffdf5" stroke="#8a86b0" strokeWidth="2"
        />
        <path d="M17 34H33M17 41H33" stroke="#e5484d" strokeWidth="4" />
      </svg>
    </Box>
  );
}

function Impact() {
  return (
    <Box
      sx={{
        position: 'absolute', top: `calc(38vh - ${u(8)})`, left: `calc(50% - ${u(8)})`, width: u(16), height: u(16),
        borderRadius: '50%', border: '1vmin solid #fff', opacity: 0,
        animation: `${shockwave} 0.8s ease-out ${HIT_SECONDS}s forwards`,
      }}
    />
  );
}

function Ball({ number, animation }: { number?: number; animation: string }) {
  return (
    <Box
      sx={{
        position: 'absolute', top: 0, left: '50%', width: u(20), height: u(20), borderRadius: '50%', overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'radial-gradient(circle at 32% 28%, #fff4b8, #ffca28 42%, #a87400)', animation,
      }}
    >
      <Box
        sx={{
          width: '62%', height: '62%', borderRadius: '50%', bgcolor: '#fffdf5', color: '#141033',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: u(7), fontWeight: 900,
          animation: `${tumble} ${HIT_SECONDS / 3}s linear 3`,
        }}
      >
        {number ?? '?'}
      </Box>
    </Box>
  );
}
