"""Site icons from scripts/icon-source.png (the app's launcher art on its green). Run by hand; commit
the output.

    uv run -q --with Pillow python3 scripts/build-icons.py
"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
src = Image.open(ROOT / "scripts" / "icon-source.png").convert("RGBA")
# Rounded corners for browser tabs and the header; the home-screen icons stay square.
mask = Image.new("L", src.size, 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, *src.size), src.width // 4, fill=255)
rounded = src.copy()
rounded.putalpha(mask)
for name, size, image in [("favicon-32.png", 32, rounded), ("icon.png", 128, rounded),
                          ("apple-touch-icon.png", 180, src), ("icon-192.png", 192, src), ("icon-512.png", 512, src)]:
    out = image.resize((size, size), Image.LANCZOS)
    (out if image is rounded else out.convert("RGB")).save(PUBLIC / name, optimize=True)
    print(name, size)
