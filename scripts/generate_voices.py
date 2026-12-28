"""Genera los audios del bingo con una voz neuronal local (Piper).

Los televisores no suelen traer voces en el navegador, así que la app
reproduce estos MP3 en lugar de usar speechSynthesis.

    python3 -m venv .venv
    .venv/bin/pip install piper-tts lameenc
    .venv/bin/python -m piper.download_voices es_ES-davefx-medium --download-dir .voices
    .venv/bin/python scripts/generate_voices.py .voices/es_ES-davefx-medium.onnx

Los nombres de archivo deben coincidir con los de src/lib/speech.ts.
"""

import sys
from pathlib import Path

import lameenc
from piper_tts import PiperVoice, SynthesisConfig

OUTPUT = Path(__file__).resolve().parent.parent / "public" / "audio"

# Algunos televisores se comen el principio mientras despiertan el altavoz
LEADING_SILENCE_SECONDS = 0.25
# La voz espera a que la bola llegue a los bolos (BOWLING_SECONDS en src/lib/timings.ts)
EXTRA_SILENCE_SECONDS = {"bingo-ok": 4.0, "bingo-no": 4.0}


def ball_phrase(ball: int) -> str:
    if ball < 10:
        return f"El {ball}."
    return f"{ball}. {', '.join(str(ball))}."


def phrases() -> dict[str, str]:
    balls = {str(n): ball_phrase(n) for n in range(1, 91)}
    return balls | {
        "sound-on": "Sonido activado.",
        "line-check": "Han cantado línea. Comprobando.",
        "line-ok": "¡Línea correcta!",
        "line-no": "La línea no es correcta. Seguimos jugando.",
        "bingo-check": "Han cantado bingo. Comprobando.",
        "bingo-ok": "¡Bingo correcto!",
        "bingo-no": "El bingo no es correcto. Seguimos jugando.",
    }


def to_mp3(voice: PiperVoice, text: str, delay: float) -> bytes:
    chunks = list(voice.synthesize(text, SynthesisConfig(length_scale=1.1)))
    rate = chunks[0].sample_rate
    silence = bytes(2 * int(rate * (LEADING_SILENCE_SECONDS + delay)))
    pcm = silence + b"".join(chunk.audio_int16_bytes for chunk in chunks)

    encoder = lameenc.Encoder()
    encoder.set_bit_rate(64)
    encoder.set_in_sample_rate(rate)
    encoder.set_channels(1)
    encoder.set_quality(2)
    return bytes(encoder.encode(pcm) + encoder.flush())


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)

    voice = PiperVoice.load(sys.argv[1])
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, text in phrases().items():
        (OUTPUT / f"{name}.mp3").write_bytes(to_mp3(voice, text, EXTRA_SILENCE_SECONDS.get(name, 0)))
    print(f"{len(phrases())} audios en {OUTPUT}")


if __name__ == "__main__":
    main()
