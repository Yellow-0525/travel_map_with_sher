"""把 assets/<id>/*.jpg 拼成一张联系表，方便一次性人工核对。

用法: python montage.py <out.png> <id1> <id2> ...
每行一个点位，最多 3 张并排，左上角标点位 id。
"""
import io, os, sys
from PIL import Image, ImageDraw

ROOT = r"G:\桌面\申儿宝宝\呼伦贝尔"
TILE = (260, 340)


def main():
    out = sys.argv[1]
    ids = sys.argv[2:]
    rows = []
    for pid in ids:
        d = os.path.join(ROOT, "assets", pid)
        files = sorted([f for f in os.listdir(d) if f.lower().endswith(".jpg")])[:3] if os.path.isdir(d) else []
        rows.append((pid, files))
    W = TILE[0] * 3 + 20
    H = TILE[1] * len(rows) + 10 * len(rows)
    sheet = Image.new("RGB", (W, H), (245, 243, 238))
    draw = ImageDraw.Draw(sheet)
    for r, (pid, files) in enumerate(rows):
        y = r * (TILE[1] + 10) + 6
        draw.text((8, y - 2), pid, fill=(30, 30, 30))
        for c, f in enumerate(files):
            im = Image.open(os.path.join(ROOT, "assets", pid, f)).convert("RGB")
            im.thumbnail(TILE)
            x = c * TILE[0] + 6
            sheet.paste(im, (x, y + 14))
    sheet.save(out, "PNG")
    print("saved", out, sheet.size)


if __name__ == "__main__":
    main()
