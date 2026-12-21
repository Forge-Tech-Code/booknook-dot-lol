"""public/og.jpg (1200x630 link preview): a mood's painting, its home screen on a phone, and the tagline.
No price in it, so a sale never makes it wrong. Pass the site's default look.

    uv run -q --with Pillow python3 scripts/og.py holiday-light
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

LOOK = sys.argv[1]
PUBLIC = Path(__file__).resolve().parent.parent / "public"
FONTS = Path.home() / "repositories/f0rg3t3ch@git.doopnet.cloud/booknook/app/src/main/res/font"
W, H = 1200, 630

im = ImageOps.fit(Image.open(PUBLIC / f"rooms/{LOOK}.webp").convert("RGB"), (W, H), Image.LANCZOS)
# Darken the bottom, so the white text reads on any painting.
shade = Image.linear_gradient("L").resize((W, 300)).point(lambda v: int(v * 0.85))
im.paste((16, 12, 14), (0, H - 300), shade)

phone = Image.open(PUBLIC / f"screens/{LOOK}-home-720.webp").convert("RGB")
phone = phone.resize((250, round(phone.height * 250 / phone.width)), Image.LANCZOS)
mask = Image.new("L", phone.size, 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, phone.width - 1, phone.height - 1), 28, fill=255)
x, y = W - phone.width - 40, 50
d = ImageDraw.Draw(im)
d.rounded_rectangle((x - 8, y - 8, x + phone.width + 7, y + phone.height + 7), 36, fill="#1B1716")
im.paste(phone, (x, y), mask)


def font(name, size, weight):
    f = ImageFont.truetype(str(FONTS / name), size)
    axes = f.get_variation_axes()
    f.set_variation_by_axes([weight] + [a["default"] for a in axes[1:]])
    return f


d.text((44, 506), "A cozy little reading nook.", font=font("fredoka.ttf", 46, 500), fill="#FFFFFF")
d.text((44, 570), "BookNook for Android  ·  booknook.lol", font=font("nunito.ttf", 28, 700), fill="#FFE3B8")
im.save(PUBLIC / "og.jpg", quality=85, optimize=True)
print("public/og.jpg")
