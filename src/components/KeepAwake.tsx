'use client';

import Box from '@mui/material/Box';
import { useEffect, useRef } from 'react';
import { useWakeLock } from '../hooks/useWakeLock';

const RETRY_MILLISECONDS = 10_000;
// El navegador puede exigir una pulsación del mando antes de dejar reproducir
const EVENTS = ['visibilitychange', 'keydown', 'click'];

/** Evita el salvapantallas del televisor con un vídeo en bucle que hace de fondo. */
export function KeepAwake() {
  const video = useRef<HTMLVideoElement>(null);
  useWakeLock(true);

  useEffect(() => {
    const player = video.current!;
    player.muted = true; // React no siempre pone el atributo, y sin él no arranca solo
    // Los navegadores antiguos no devuelven una promesa en play()
    const resume = () => {
      if (player.paused) player.play()?.catch(() => {});
    };
    resume();
    const timer = setInterval(resume, RETRY_MILLISECONDS);
    EVENTS.forEach((event) => document.addEventListener(event, resume));

    return () => {
      clearInterval(timer);
      EVENTS.forEach((event) => document.removeEventListener(event, resume));
    };
  }, []);

  return (
    <Box
      component="video" ref={video} src="/video/fondo.mp4"
      autoPlay muted loop playsInline aria-hidden tabIndex={-1}
      sx={{
        position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
        objectFit: 'cover', zIndex: -1, pointerEvents: 'none',
      }}
    />
  );
}
