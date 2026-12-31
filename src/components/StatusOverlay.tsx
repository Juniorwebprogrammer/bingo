import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import { useRejectedPrize } from '../hooks/useRejectedPrize';
import { getBanner, type Banner } from '../lib/banner';
import { PORTRAIT } from '../lib/layout';
import { BOWLING_SECONDS } from '../lib/timings';
import type { BingoGame } from '../types/bingo';
import { fadeIn, heartbeat, shake, slam, spin } from './overlay/animations';
import { BowlingScene } from './overlay/BowlingScene';
import { Confetti } from './overlay/Confetti';
import { DROP_SECONDS, DroppingBall } from './overlay/DroppingBall';
import { ResultMark } from './overlay/ResultMark';

const LOOKS = {
  checking: { background: 'rgba(8,6,28,0.93)', color: 'primary.main', animation: `${slam} 0.5s ease-out 0.7s both, ${heartbeat} 1.4s ease-in-out ${DROP_SECONDS}s infinite` },
  ok: { background: 'rgba(8,6,28,0.93)', color: 'primary.main', animation: `${slam} 0.7s ease-out both` },
  no: { background: 'rgba(58,6,18,0.95)', color: '#ff6b70', animation: `${shake} 0.8s ease-in-out 0.2s both` },
  pause: { background: 'rgba(8,6,28,0.9)', color: 'primary.main', animation: 'none' },
};

export function StatusOverlay({ game, isTest = false }: { game: BingoGame; isTest?: boolean }) {
  const rejected = useRejectedPrize(game);
  const banner = getBanner(game, rejected);
  if (!banner) return null;

  return <BannerScreen key={`${banner.kind}-${banner.prize}`} banner={banner} ball={game.drawnNumbers.at(-1)} isTest={isTest} />;
}

interface BannerProps {
  banner: Banner;
  ball?: number;
  isTest: boolean;
}

function BannerScreen({ banner, ball, isTest }: BannerProps) {
  const { kind, prize } = banner;
  // El resultado del bingo se sabe cuando la bola llega a los bolos
  const isBowling = prize === 'bingo' && (kind === 'ok' || kind === 'no');
  const revealed = useReveal(isBowling ? BOWLING_SECONDS : 0);

  return (
    <Box
      role="status"
      sx={{
        position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden', p: '5vmin',
        bgcolor: revealed ? LOOKS[kind].background : 'rgba(8,6,28,0.97)', transition: 'background-color 0.4s',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', animation: `${fadeIn} 0.25s ease-out`,
      }}
    >
      {isBowling && <BowlingScene strike={kind === 'ok'} number={ball} dimmed={revealed} />}
      {/* Para que nadie crea que alguien ha cantado de verdad */}
      {isTest && (
        <Typography sx={{ position: 'absolute', top: '3.5vmin', left: '3.5vmin', fontSize: '4vmin', fontWeight: 900, bgcolor: '#fff', color: '#141033', px: '2vmin', borderRadius: '1vmin', zIndex: 1 }}>
          PRUEBA
        </Typography>
      )}
      {revealed && <BannerContent banner={banner} ball={ball} />}
    </Box>
  );
}

function BannerContent({ banner: { kind, prize, title, subtitle }, ball }: { banner: Banner; ball?: number }) {
  const look = LOOKS[kind];

  return (
    <>
      {kind === 'ok' && <Rays />}
      {kind === 'ok' && <Confetti pieces={prize === 'bingo' ? 80 : 40} />}
      {(kind === 'ok' || kind === 'no') && <ResultMark result={kind} />}
      {kind === 'checking' && <DroppingBall number={ball} />}
      <Typography
        sx={{
          position: 'relative', mt: '2vmin', fontSize: '24vmin', [PORTRAIT]: { fontSize: '14vmin' }, fontWeight: 900, lineHeight: 1.1,
          color: look.color, textShadow: '0 1vmin 3vmin rgba(0,0,0,0.6)', animation: look.animation,
        }}
      >
        {title}
      </Typography>
      <Typography sx={{ position: 'relative', mt: '2vmin', fontSize: '5vmin' }}>{subtitle}</Typography>
    </>
  );
}

function useReveal(seconds: number): boolean {
  const [revealed, setRevealed] = useState(seconds === 0);
  useEffect(() => {
    if (seconds === 0) return;
    const timer = setTimeout(() => setRevealed(true), seconds * 1000);
    return () => clearTimeout(timer);
  }, [seconds]);
  return revealed;
}

// Destellos girando detrás del premio
function Rays() {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute', width: '150vmax', height: '150vmax', borderRadius: '50%',
        top: 'calc(50% - 75vmax)', left: 'calc(50% - 75vmax)', opacity: 0.13,
        background: 'repeating-conic-gradient(#ffca28 0deg 9deg, transparent 9deg 22.5deg)',
        animation: `${spin} 24s linear infinite`,
      }}
    />
  );
}
