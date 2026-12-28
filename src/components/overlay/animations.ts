import { keyframes } from '@emotion/react';

// Solo transform, opacity y trazo: son baratas para el procesador de un televisor

export const fadeIn = keyframes`
  from { opacity: 0; }
`;

export const slam = keyframes`
  from { transform: scale(3); opacity: 0; }
  60% { transform: scale(0.9); opacity: 1; }
  80% { transform: scale(1.08); }
  to { transform: none; }
`;

export const heartbeat = keyframes`
  0%, 100% { transform: scale(1); }
  15% { transform: scale(1.08); }
  30% { transform: scale(1); }
  45% { transform: scale(1.05); }
`;

export const shake = keyframes`
  0%, 100% { transform: none; }
  15%, 55% { transform: translateX(-4vw) rotate(-3deg); }
  35%, 75% { transform: translateX(4vw) rotate(3deg); }
  90% { transform: translateX(-1vw); }
`;

// Caída de la bola: botes cada vez más bajos, aplastándose al tocar el suelo.
// Todos los pasos usan las mismas funciones para que el navegador las interpole bien
export const drop = keyframes`
  0% { transform: translateY(-100vh) scale(0.9, 1.1); animation-timing-function: cubic-bezier(0.5, 0, 1, 1); }
  38% { transform: translateY(0) scale(1.3, 0.7); animation-timing-function: ease-out; }
  55% { transform: translateY(-20vh) scale(0.94, 1.07); animation-timing-function: ease-in; }
  70% { transform: translateY(0) scale(1.18, 0.83); animation-timing-function: ease-out; }
  82% { transform: translateY(-7vh) scale(0.98, 1.02); animation-timing-function: ease-in; }
  92% { transform: translateY(0) scale(1.07, 0.93); }
  100% { transform: translateY(0) scale(1, 1); }
`;

export const roll = keyframes`
  from { transform: rotate(-540deg); }
`;

export const shadow = keyframes`
  0% { transform: scale(0.1); opacity: 0; }
  38% { transform: scale(1.3); opacity: 0.7; }
  55% { transform: scale(0.7); opacity: 0.35; }
  70% { transform: scale(1.2); opacity: 0.7; }
  100% { transform: scale(1); opacity: 0.6; }
`;

export const shockwave = keyframes`
  from { transform: scale(0.4); opacity: 0.9; }
  to { transform: scale(2.6); opacity: 0; }
`;

export const spin = keyframes`
  to { transform: rotate(360deg); }
`;

export const fall = keyframes`
  from { transform: translate3d(0, -10vh, 0) rotate(0deg); }
  to { transform: translate3d(6vw, 110vh, 0) rotate(720deg); }
`;

export const draw = keyframes`
  from { stroke-dashoffset: 1; }
`;

export const popIn = keyframes`
  from { transform: scale(0); }
  70% { transform: scale(1.2); }
`;
