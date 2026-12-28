import { supabase } from './supabase';

// Aviso del panel a la pantalla por Realtime. No se guarda nada en la base de datos
const CHANNEL = 'bingo-preview';
const EVENT = 'preview';

/** Pide a las pantallas abiertas que enseñen las animaciones de prueba. */
export async function requestPreview(): Promise<boolean> {
  const channel = supabase.channel(CHANNEL);
  try {
    return (await channel.httpSend(EVENT, {})).success;
  } catch (error) {
    console.error(error);
    return false;
  } finally {
    void supabase.removeChannel(channel);
  }
}

export function onPreviewRequest(onRequest: () => void): () => void {
  const channel = supabase.channel(CHANNEL).on('broadcast', { event: EVENT }, onRequest).subscribe();
  return () => void supabase.removeChannel(channel);
}
