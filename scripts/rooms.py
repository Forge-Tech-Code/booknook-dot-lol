"""public/rooms/<mood>-<light|dark>.webp: the shared wishlist's header art, converted from the picked
renders (Z-Image-Turbo, run locally; prompts in ~/Pictures/booknook-art/final.sh).

    uv run -q --with Pillow python3 scripts/rooms.py
"""
from pathlib import Path
from PIL import Image

SRC = Path.home() / "Pictures/booknook-art/final"
OUT = Path(__file__).resolve().parent.parent / "public/rooms"
# One layout per mood (1 = blanket nest, 3 = terrace daybed), so day and night match.
LAYOUT = {"dusk": 3, "rainy_cafe": 1, "forest": 1, "midnight": 1, "seaside": 3}

OUT.mkdir(parents=True, exist_ok=True)
for mood, layout in LAYOUT.items():
    for scheme, time in (("light", "day"), ("dark", "night")):
        out = OUT / f"{mood}-{scheme}.webp"
        Image.open(SRC / f"{mood}-{layout}-{time}-101.png").save(out, quality=82, method=6)
        print(out.name, out.stat().st_size // 1024, "KB")
