/** Audios de public/audio. Se generan con scripts/generate_voices.py */
export type Clip = number | 'sound-on' | `${'line' | 'bingo'}-${'check' | 'ok' | 'no'}`;

// Web Audio en vez de <audio>: muchos televisores solo reproducen un medio a la vez,
// y la voz se peleaba con el vídeo que evita el salvapantallas
let context: AudioContext | undefined;
let speaking: AudioBufferSourceNode | undefined;
let latestRequest = 0;

// El navegador deja el audio en suspenso, sin dar error, hasta que se pulsa algo
const UNLOCK_MILLISECONDS = 1000;

/** Reproduce un audio, cortando el anterior. Devuelve false si el navegador no deja. */
export async function play(clip: Clip): Promise<boolean> {
  const request = ++latestRequest;
  try {
    context ??= new AudioContext();
    // Se llama antes de cualquier espera para que cuente como respuesta a la pulsación
    const unlocked = context.resume();
    const buffer = await load(context, clip);
    await Promise.race([unlocked, new Promise((resolve) => setTimeout(resolve, UNLOCK_MILLISECONDS))]);
    if (context.state !== 'running') return false;

    // Mientras cargaba se ha pedido otro: ese manda
    if (request === latestRequest) start(context, buffer);
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
}

// Se descarga entero antes de sonar: una red floja no puede cortarlo a medias
async function load(audio: AudioContext, clip: Clip): Promise<AudioBuffer> {
  const response = await fetch(`/audio/${clip}.mp3`);
  if (!response.ok) throw new Error(`No se pudo cargar el audio ${clip}: ${response.status}`);
  return audio.decodeAudioData(await response.arrayBuffer());
}

function start(audio: AudioContext, buffer: AudioBuffer): void {
  speaking?.stop();
  speaking = audio.createBufferSource();
  speaking.buffer = buffer;
  speaking.connect(audio.destination);
  speaking.start();
}
