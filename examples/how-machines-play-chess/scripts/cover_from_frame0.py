"""Turn the reel's frame 0 into a cover scene for compose_cover.py.

Frame 0 carries the AGILabs badge on top and the hook panel at the bottom. This keeps the picture
between them (the board, the red X, the phone on the bowl), enlarges it to fill y 760-1920 and fades
the top band into the dark kitchen wall, so the headline sits on calm dark ground.

    uv run --with pillow python scripts/cover_from_frame0.py out/frame0.png cover/work/scene-c.png
"""
import sys

from PIL import Image

W, H = 1080, 1920
SRC_TOP, SRC_BOTTOM = 205, 1205  # under the badge, above the hook panel
DEST_TOP = 640  # the picture starts here; above it, dark band for the headline
FADE = 260  # px over which the picture fades into the dark band

src = Image.open(sys.argv[1]).convert("RGB")
crop = src.crop((0, SRC_TOP, W, SRC_BOTTOM))
scale = (H - DEST_TOP) / crop.height
big = crop.resize((round(W * scale), H - DEST_TOP), Image.LANCZOS)
x = (big.width - W) // 2
big = big.crop((x, 0, x + W, big.height))

out = Image.new("RGB", (W, H), (14, 12, 18))
# Dark band: a vertical gradient from near black to the wall's dark brown.
for y in range(DEST_TOP + FADE):
    k = y / (DEST_TOP + FADE)
    out.paste((int(10 + 22 * k), int(10 + 14 * k), int(16 + 8 * k)), (0, y, W, y + 1))
mask = Image.new("L", big.size, 255)
for y in range(FADE):
    mask.paste(int(255 * (y / FADE) ** 1.4), (0, y, W, y + 1))
out.paste(big, (0, DEST_TOP), mask)
out.save(sys.argv[2])
