"""public/rooms/<mood>-<light|dark>.webp: the paintings (site and app), converted from the picked
renders (Z-Image-Turbo, run locally; prompts in ~/Pictures/booknook-art/poses-variants.sh: reader, dog and cat). The app's
res/drawable-nodpi/room_<mood>_<light|dark>.webp are copies: copy them over after a run. The app also has `_male` and `_none` variants (the
Show character setting); the site shows only the female set.

    uv run -q --with Pillow python3 scripts/rooms.py
"""
from pathlib import Path
from PIL import Image

SRC = Path.home() / "Pictures/booknook-art/poses"
OUT = Path(__file__).resolve().parent.parent / "public/rooms"
# mood: (light, dark)
SCENES = {
    "dusk": ("female/train-107", "female/upside-down-101"),
    "rainy_cafe": ("female/rainy-kitchen-102", "female/bathtub-103"),
    "forest": ("female/hammock-101", "female/mushroom-path-101"),
    "midnight": ("female/floor-tummy-101", "female/armchair-102"),
    "seaside": ("female/coast-dock-102", "female/coast-campfire-103"),
    "holiday": ("female/holiday-morning-102", "female/holiday-midnight-101"),
}

OUT.mkdir(parents=True, exist_ok=True)
for mood, scenes in SCENES.items():
    for scheme, scene in zip(("light", "dark"), scenes):
        out = OUT / f"{mood}-{scheme}.webp"
        Image.open(SRC / f"{scene}.png").save(out, quality=82, method=6)
        print(out.name, out.stat().st_size // 1024, "KB")
