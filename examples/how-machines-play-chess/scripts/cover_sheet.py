"""Lay cover candidates side by side with a letter over each, for the author to pick from.

Top row: the full 1080x1920 covers. Bottom row: the same covers cropped to the profile grid's 3:4
band (y 240-1680) at about 300 px wide, the size they are seen at on the account page.

    uv run --with pillow python scripts/cover_sheet.py cover/sheet.png cover/cover-a.png cover/cover-b.png ...
"""
import sys

from PIL import Image, ImageDraw, ImageFont

FONT = "/System/Library/Fonts/Avenir Next.ttc"
out, covers = sys.argv[1], sys.argv[2:]
gap, w, h, label_h = 30, 540, 960, 90
gw, gh = 300, 400  # grid size
n = len(covers)
width = n * w + (n - 1) * gap + 2 * gap
height = label_h + h + gap + gh + gap
canvas = Image.new("RGB", (width, height), (18, 18, 24))
draw = ImageDraw.Draw(canvas)
face = ImageFont.truetype(FONT, 64, index=8)
small = ImageFont.truetype(FONT, 26, index=2)
for i, path in enumerate(covers):
    im = Image.open(path).convert("RGB")
    x = gap + i * (w + gap)
    letter = chr(ord("A") + i)
    draw.text((x + w // 2, label_h // 2), letter, font=face, fill=(255, 214, 90), anchor="mm")
    canvas.paste(im.resize((w, h), Image.LANCZOS), (x, label_h))
    grid = im.crop((0, 240, 1080, 1680)).resize((gw, gh), Image.LANCZOS)
    gx = x + (w - gw) // 2
    canvas.paste(grid, (gx, label_h + h + gap))
    draw.text((gx - 12, label_h + h + gap + gh // 2), f"{letter}", font=small, fill=(160, 160, 170), anchor="rm")
canvas.save(out)
print(out, canvas.size)
