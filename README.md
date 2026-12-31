# Bingo

Bingo de 90 bolas para jugar en casa o en un local: el televisor muestra las bolas y las canta, y la partida se dirige desde el móvil. Los cartones son de papel.

![Pantalla principal con la bola actual y el tablero](docs/pantalla.png)

![Bolera al resolver un bingo](docs/bolos.png)

| Han cantado | Premio confirmado | Cartón no válido |
| --- | --- | --- |
| ![Bola cayendo al cantar línea](docs/comprobando.png) | ![Animación de bingo con confeti](docs/premio.png) | ![Aviso de línea no válida](docs/no.png) |

## Qué hace

- **Pantalla del televisor** (`/`): bola actual, las cinco anteriores, tablero del 1 al 90, premios repartidos y, cuando alguien canta, una bola que cae rebotando y carteles animados.
- **Panel de control** (`/admin`): protegido con PIN. Saca bolas a mano o en automático, comprueba los cartones y empieza rondas nuevas.
- **Voz**: audios en MP3 generados con una voz neuronal, así que suena también en televisores sin voces instaladas.
- **Tiempo real**: la pantalla se actualiza sola con Supabase Realtime.

## Puesta en marcha

Necesitas Node.js 22 y un proyecto de [Supabase](https://supabase.com) (vale el plan gratuito).

1. Instala las dependencias:

   ```bash
   npm ci
   ```

2. En Supabase, abre **SQL Editor** y ejecuta [supabase/schema.sql](supabase/schema.sql). Crea la tabla, los permisos y activa Realtime.

   Si ya tenías la tabla de una versión anterior, ejecuta en su lugar [supabase/migrations/001_limites_de_premios.sql](supabase/migrations/001_limites_de_premios.sql) antes de actualizar la app.

3. Crea el archivo `.env.local` en la raíz:

   | Variable | Para qué sirve |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave pública. El navegador solo puede leer |
   | `SUPABASE_SECRET_KEY` | Clave secreta. Solo la usa el servidor para escribir |
   | `ADMIN_PIN` | PIN del panel de control |

   No subas este archivo al repositorio ni pongas `NEXT_PUBLIC_` delante de la clave secreta o del PIN.

4. Arranca la app:

   ```bash
   npm run dev
   ```

   Abre <http://localhost:3000> para la pantalla y <http://localhost:3000/admin> para el panel.

## Cómo se juega

1. Abre `/` en el televisor y pulsa **Activar sonido** (con el mando, basta con OK). Los navegadores no dejan sonar nada hasta que se pulsa algo, así que hay que repetirlo si se recarga la página.
2. Abre `/admin` en el móvil, escribe el PIN y ajusta los jugadores y cuántas líneas y bingos habrá.
3. Saca bolas con **Sacar bola** o elige un intervalo en **Modo automático**.
4. Si alguien canta, pulsa **Línea** o **Bingo**: la partida se detiene. Escribe los números del cartón y confirma o rechaza.
5. Después de un premio válido, pulsa **Reanudar**. La ronda termina con el último bingo.

Por defecto hay una línea y un bingo por ronda; se pueden repartir hasta 20 de cada, o ninguna línea. Se pueden cambiar en mitad de la partida, sin bajar de los premios ya dados, y la ronda nueva conserva la configuración. La línea se comprueba con 5 números y el bingo con 15.

El sorteo no es azar puro: favorece a las decenas que van atrasadas para que no salgan rachas de una misma zona. Cualquier bola que quede puede salir. Se ajusta con `BALANCE` en [src/lib/bingo.ts](src/lib/bingo.ts) (0 es azar puro).

Al resolver un bingo, la bola del último número rueda por una bolera: si el cartón es válido derriba los bolos, y si no, se va por el canal.

El modo automático funciona desde el móvil: deja el panel abierto y en primer plano.

Con **Probar animación**, la pantalla enseña durante unos 30 segundos una línea válida, un bingo válido y otro no válido, marcados como «PRUEBA», sin cambiar la partida. Sirve para comprobar el televisor y el volumen antes de empezar. Si sale una bola o alguien canta, la prueba se corta.

## Publicar

Cualquier alojamiento que ejecute Next.js sirve. En [Vercel](https://vercel.com), importa el repositorio y añade las cuatro variables de `.env.local`. Después abre la dirección publicada en el televisor.

Para probar en local desde el televisor, ejecuta `npm run build && npm start` y entra en `http://IP-DE-TU-ORDENADOR:3000` desde la misma red.

## Televisores compatibles

La app se compila para **Chrome 68 o posterior**, que en LG es webOS 5 (2020) en adelante. Los modelos de 2019 y anteriores (webOS 4, Chrome 53) no están soportados.

Para mantenerlo, no uses en los estilos `min()`, `max()`, `inset` ni `gap` en contenedores flex. Los tests detectan los tres primeros.

## Salvapantallas

Para que el televisor no active el salvapantallas, el fondo de la pantalla es un vídeo en bucle sin sonido (`public/video/fondo.mp4`), y donde el navegador lo permite se pide además mantener la pantalla encendida. Si cambias el degradado del fondo, vuelve a generar el vídeo:

```bash
.venv/bin/pip install imageio-ffmpeg
.venv/bin/python scripts/generate_background.py
```

## Tests

```bash
npm test            # una pasada
npm run test:watch  # se repiten al guardar
npm run lint
```

Usan Vitest y Testing Library, con la base de datos y el audio simulados: no tocan tu partida ni necesitan `.env.local`.

| Archivo | Qué comprueba |
| --- | --- |
| `tests/bingo.test.ts` | Reglas: sacar, deshacer, cantar, confirmar y rechazar |
| `tests/gameRow.test.ts` | Conversión entre la partida y la fila de la base de datos |
| `tests/actions.test.ts` | PIN, control de versiones y errores al guardar |
| `tests/announce.test.ts` | Qué se canta y qué cartel toca |
| `tests/speech.test.ts` | Reproducción y que no falte ningún MP3 |
| `tests/useAnnouncer.test.tsx` | El sonido solo suena cuando está activado |
| `tests/StatusOverlay.test.tsx` | Carteles de premio y de cartón no válido |
| `tests/ClaimPanel.test.tsx` | Comprobación del cartón en el panel |
| `tests/Controls.test.tsx` | Líneas, bingos y botón de prueba del panel |
| `tests/useAnimationPreview.test.tsx` | La prueba de animaciones no se mezcla con la partida |

No hay tests de extremo a extremo contra un Supabase real.

## Cambiar las voces

Los audios de `public/audio/` se generan con [Piper](https://github.com/OHF-Voice/piper1-gpl), que funciona en tu ordenador sin clave de API. La voz incluida es `es_ES-davefx-medium`, con datos de entrenamiento CC0.

```bash
python3 -m venv .venv
.venv/bin/pip install piper-tts lameenc
.venv/bin/python -m piper.download_voices es_ES-davefx-medium --download-dir .voices
.venv/bin/python scripts/generate_voices.py .voices/es_ES-davefx-medium.onnx
```

Las frases están en [scripts/generate_voices.py](scripts/generate_voices.py). Para usar otra voz, cambia el nombre del modelo y revisa su licencia.

## Si algo falla

| Problema | Qué mirar |
| --- | --- |
| Se queda en «Conectando…» | Espera 15 segundos: la pantalla mostrará el error y el navegador. Revisa las variables de Supabase, `schema.sql` y que el televisor sea compatible |
| La pantalla no se actualiza sola | Que Realtime esté activado en la tabla `bingo_games` |
| Salta el salvapantallas | Que `/video/fondo.mp4` se abra en el televisor. Pulsa OK una vez por si el navegador no dejó arrancar el vídeo |
| No suena | Que se haya pulsado **Activar sonido**, el volumen y que `/audio/1.mp3` se abra en el navegador |
| «No se pudo activar» | El navegador ha bloqueado el audio: vuelve a pulsar el botón |
| El panel dice que falta actualizar la base de datos | Ejecuta la migración de `supabase/migrations/` |
| El panel dice que no puede guardar | `SUPABASE_SECRET_KEY` y la conexión |

## Estructura

```
src/
  app/          Páginas (/ y /admin) y la acción de servidor que escribe
  components/   Pantalla del televisor, carteles animados y panel
  hooks/        Tiempo real, voz y modo automático
  lib/          Reglas del juego, sin React
public/audio/   Voces en MP3
supabase/       Esquema de la base de datos
tests/          Tests
```

Hecho con Next.js 16, React 19, Material UI y Supabase.
