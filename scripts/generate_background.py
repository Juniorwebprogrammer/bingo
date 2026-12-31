"""Genera public/video/fondo.mp4: el fondo de la pantalla en vídeo.

Un televisor no activa el salvapantallas mientras reproduce un vídeo. Este es
idéntico al degradado de src/components/Providers.tsx, así que no se nota.

    python3 -m venv .venv
    .venv/bin/pip install imageio-ffmpeg
    .venv/bin/python scripts/generate_background.py
"""

import subprocess
from math import hypot
from pathlib import Path

import imageio_ffmpeg

OUTPUT = Path(__file__).resolve().parent.parent / "public" / "video" / "fondo.mp4"
WIDTH, HEIGHT, FPS, SECONDS = 1280, 720, 25, 10
INNER, OUTER = (0x2A, 0x22, 0x66), (0x0D, 0x0B, 0x24)


def frame() -> bytes:
    """radial-gradient(circle at 25% 20%, INNER, OUTER 60%)"""
    cx, cy = WIDTH * 0.25, HEIGHT * 0.2
    radius = hypot(WIDTH - cx, HEIGHT - cy) * 0.6
    pixels = bytearray()
    for y in range(HEIGHT):
        for x in range(WIDTH):
            t = min(1.0, hypot(x - cx, y - cy) / radius)
            pixels.extend(round(a + (b - a) * t) for a, b in zip(INNER, OUTER))
    return bytes(pixels)


def main() -> None:
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    command = [
        imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{WIDTH}x{HEIGHT}", "-r", str(FPS), "-i", "-",
        # H.264 sencillo para que lo decodifique cualquier televisor, sin pista de audio
        # para que no compita con la voz
        "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
        "-c:v", "libx264", "-profile:v", "main", "-level", "4.0", "-crf", "20",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-movflags", "+faststart", str(OUTPUT),
    ]
    subprocess.run(command, input=frame() * (FPS * SECONDS), check=True)
    print(f"{OUTPUT} ({OUTPUT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
