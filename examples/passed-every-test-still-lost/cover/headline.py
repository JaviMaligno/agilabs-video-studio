"""Sets the headline over the Codex art: art-<x>.png -> thumb-<x>.png (1280x720), plus a side-by-side sheet.

The art was generated with Codex from ref-style.png / ref-robot.png (the video's own kitchen and robot).
Run: uv run --with pillow python cover/headline.py (from the project folder).
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).parent
BLACK = "/System/Library/Fonts/Supplemental/Arial Black.ttf"
BOLD = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
WHITE = (248, 250, 252)
ROSE = (251, 113, 133)
MUTED = (148, 163, 184)

# Same headline on every art; one list per line, (text, highlighted).
LINES = [[("Passed every", False)], [("test.", False)], [("Still ", False), ("lost.", True)]]
SIZE, STEP, TOP, MAX_X = 68, 86, 205, 580


def compose(art: Path, out: Path) -> Image.Image:
    im = Image.open(art).convert("RGB").resize((1280, 720), Image.LANCZOS)
    shade = Image.new("L", im.size, 0)
    sd = ImageDraw.Draw(shade)
    for x in range(700):
        sd.line([(x, 0), (x, 720)], fill=int(150 * (1 - x / 700)))
    im = Image.composite(Image.new("RGB", im.size, (8, 10, 30)), im, shade)
    font = ImageFont.truetype(BLACK, SIZE)
    y = TOP
    for parts in LINES:
        d = ImageDraw.Draw(im)
        width = sum(d.textlength(t, font=font) for t, _ in parts)
        assert 64 + width <= MAX_X, f"line too wide: {parts}"
        shadow = Image.new("RGBA", im.size, (0, 0, 0, 0))
        sdraw = ImageDraw.Draw(shadow)
        x = 64
        for text, _ in parts:
            sdraw.text((x + 4, y + 6), text, font=font, fill=(0, 0, 0, 180))
            x += sdraw.textlength(text, font=font)
        blurred = shadow.filter(ImageFilter.GaussianBlur(6))
        im.paste(blurred, (0, 0), blurred)
        d = ImageDraw.Draw(im)
        x = 64
        for text, hi in parts:
            d.text((x, y), text, font=font, fill=ROSE if hi else WHITE)
            x += d.textlength(text, font=font)
        y += STEP
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([64, 610, 254, 660], radius=10, outline=MUTED, width=2)
    d.text((84, 616), "AGILABS", font=ImageFont.truetype(BOLD, 30), fill=WHITE)
    im.save(out)
    return im


def main() -> None:
    thumbs = []
    for art in sorted(HERE.glob("art-*.png")):
        key = art.stem.split("-")[1]
        thumbs.append((key, compose(art, HERE / f"thumb-{key}.png")))
    sheet = Image.new("RGB", (1280 * len(thumbs) + 40 * (len(thumbs) - 1), 720 + 90), (20, 22, 30))
    d = ImageDraw.Draw(sheet)
    for i, (key, im) in enumerate(thumbs):
        sheet.paste(im, (i * 1320, 90))
        d.text((i * 1320 + 20, 15), key.upper(), font=ImageFont.truetype(BOLD, 56), fill=WHITE)
    sheet.save(HERE / "sheet.png")
    print(HERE / "sheet.png")


if __name__ == "__main__":
    main()
