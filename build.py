# -*- coding: utf-8 -*-
"""
打包成单文件交付版：dist/呼伦贝尔旅行地图.html

用法：在项目根目录执行  python build.py
产物：
  dist/呼伦贝尔旅行地图.html   把 Leaflet、全部数据、所有图片内联成一个文件
  dist/使用说明.txt            给拿到包的人看的说明

图片会重新压缩（最长边 1200px、JPEG q74）再 base64，控制成品体积。
"""
import io
import os
import re
import json
import base64
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
os.chdir(ROOT)

MAX_SIDE = 1200
QUALITY = 74


def shrink(path):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    if max(w, h) > MAX_SIDE:
        r = MAX_SIDE / max(w, h)
        im = im.resize((int(w * r), int(h * r)), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=QUALITY, optimize=True)
    return buf.getvalue()


def main():
    html = io.open("index.html", encoding="utf-8").read()

    # 1) Leaflet 样式表
    css = io.open("vendor/leaflet.css", encoding="utf-8").read()
    css = re.sub(r"url\([^)]*\)", "none", css)
    html = html.replace(
        '<link rel="stylesheet" href="vendor/leaflet.css">',
        "<style>\n" + css + "\n</style>")

    # 2) 图片 -> base64
    embedded = {}
    src_kb = out_kb = 0
    for dirpath, _, files in os.walk("assets"):
        for f in files:
            if not f.lower().endswith((".jpg", ".jpeg", ".png", ".svg")):
                continue
            full = os.path.join(dirpath, f)
            key = full.replace("\\", "/")
            src_kb += os.path.getsize(full) / 1024
            if f.lower().endswith(".svg"):
                data = open(full, "rb").read()
                out_kb += len(data) / 1024
                embedded[key] = "data:image/svg+xml;base64," + base64.b64encode(data).decode()
            else:
                data = shrink(full)
                out_kb += len(data) / 1024
                embedded[key] = "data:image/jpeg;base64," + base64.b64encode(data).decode()

    # 3) 内联脚本
    def inline(src):
        nonlocal html
        tag = '<script src="%s"></script>' % src
        assert tag in html, "找不到脚本标签: " + src
        code = io.open(src, encoding="utf-8").read().replace("</script", "<\\/script")
        html = html.replace(tag, "<script>\n" + code + "\n</script>")

    inline("vendor/leaflet.js")
    for src in re.findall(r'<script src="(data/[^"]+\.js)"></script>', html):
        inline(src)

    html = html.replace(
        '<script src="app.js"></script>',
        "<script>window.EMBEDDED=" + json.dumps(embedded, separators=(",", ":")) +
        ";</script>\n<script src=\"app.js\"></script>")
    inline("app.js")

    os.makedirs("dist", exist_ok=True)
    out = os.path.join("dist", "呼伦贝尔旅行地图.html")
    io.open(out, "w", encoding="utf-8", newline="\n").write(html)

    print("图片 %.1f MB -> 内嵌 %.1f MB" % (src_kb / 1024, out_kb / 1024))
    print("成品 %.2f MB -> %s" % (os.path.getsize(out) / 1024 / 1024, out))


if __name__ == "__main__":
    main()
