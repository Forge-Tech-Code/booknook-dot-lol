"""public/rooms/<mood>-<light|dark>.webp: the paintings (site and app), converted from the picked
renders (Z-Image-Turbo, run locally; prompts in ~/Pictures/booknook-art/poses.sh). The app's
res/drawable-nodpi/room_<mood>_<light|dark>.webp are copies: copy them over after a run.

    uv run -q --with Pillow python3 scripts/rooms.py
"""
from pathlib import Path
from PIL import Image

SRC = Path.home() / "Pictures/booknook-art/poses"
OUT = Path(__file__).resolve().parent.parent / "public/rooms"
# mood: (light, dark)
SCENES = {
    "dusk": ("train-101", "upside-down-101"),
    "rainy_cafe": ("rainy-kitchen-101", "bathtub-101"),
    "forest": ("hammock-101", "mushroom-path-101"),
    "midnight": ("floor-tummy-101", "armchair-101"),
    "seaside": ("coast/coast-dock-101", "coast/coast-campfire-202"),
}

OUT.mkdir(parents=True, exist_ok=True)
for mood, scenes in SCENES.items():
    for scheme, scene in zip(("light", "dark"), scenes):
        out = OUT / f"{mood}-{scheme}.webp"
        Image.open(SRC / f"{scene}.png").save(out, quality=82, method=6)
        print(out.name, out.stat().st_size // 1024, "KB")
