/** Audios de public/audio. Se generan con scripts/generate_voices.py */
export type Clip = number | 'sound-on' | `${'line' | 'bingo'}-${'check' | 'ok' | 'no'}`;

// Un único reproductor: una vez desbloqueado con un clic, el navegador deja reutilizarlo
let player: HTMLAudioElement | undefined;

/** Reproduce un audio, cortando el anterior. Devuelve false si el navegador no deja. */
export async function play(clip: Clip): Promise<boolean> {
  player ??= new Audio();
  player.src = `/audio/${clip}.mp3`;
  try {
    await player.play();
    return true;
  } catch (error) {
    // AbortError: otro audio lo ha interrumpido, no es un fallo
    if (error instanceof DOMException && error.name === 'AbortError') return true;
    console.error(error);
    return false;
  }
}
