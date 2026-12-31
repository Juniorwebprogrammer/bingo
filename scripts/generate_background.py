"""Genera public/video/fondo.mp4, el vídeo que evita el salvapantallas.

Un televisor no lo activa mientras reproduce un vídeo. Es un color liso, el de la
esquina inferior derecha del fondo (src/components/Providers.tsx), así que no se ve.

    python3 -m venv .venv
    .venv/bin/pip install imageio-ffmpeg
    .venv/bin/python scripts/generate_background.py
"""

import subprocess
from pathlib import Path

import imageio_ffmpeg

OUTPUT = Path(__file__).resolve().parent.parent / "public" / "video" / "fondo.mp4"
COLOR = "0x0d0b24"


def main() -> None:
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    command = [
        imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error",
        "-f", "lavfi", "-i", f"color=c={COLOR}:size=320x180:rate=25:duration=10",
        # H.264 sencillo para que lo decodifique cualquier televisor, sin pista de audio
        "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
        "-c:v", "libx264", "-profile:v", "main", "-level", "4.0",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-movflags", "+faststart", str(OUTPUT),
    ]
    subprocess.run(command, check=True)
    print(f"{OUTPUT} ({OUTPUT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
