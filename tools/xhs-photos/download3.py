"""Download note photos listed in covers2.jsonl, pick the best 3 per POI.

- 只接受边长 >= 560、比例在 0.55–1.9 之间的图
- 每行 {id, name, urls:[...]}，已存在 3 张的跳过
- 输出 assets/<id>/1..3.jpg
"""
import io, json, os, sys, urllib.request
from PIL import Image

ROOT = r"G:\桌面\申儿宝宝\呼伦贝尔"
SRC = sys.argv[1] if len(sys.argv) > 1 else r"C:\Users\21989\AppData\Local\Temp\xhspic\covers2.jsonl"
LOG = r"C:\Users\21989\AppData\Local\Temp\xhspic\download.log"
HEAD = {"User-Agent": "Mozilla/5.0", "Referer": "https://www.xiaohongshu.com/"}


def fetch(url):
    req = urllib.request.Request(url, headers=HEAD)
    with urllib.request.urlopen(req, timeout=25) as r:
        return r.read()


def ok_image(im):
    w, h = im.size
    if w < 560 or h < 560:
        return False
    r = w / float(h)
    return 0.55 <= r <= 1.9


def main():
    ok = 0
    if not os.path.exists(SRC):
        print("no source")
        return
    with io.open(SRC, encoding="utf-8-sig", errors="ignore") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                rec = json.loads(line)
            except Exception:
                continue
            pid, urls = rec.get("id"), rec.get("urls") or []
            d = os.path.join(ROOT, "assets", pid)
            os.makedirs(d, exist_ok=True)
            if os.path.exists(os.path.join(d, ".reviewed")):
                continue
            have = len([x for x in os.listdir(d) if x.lower().endswith(".jpg")])
            if have >= 3:
                continue
            n = have
            for u in urls:
                if n >= 3:
                    break
                try:
                    im = Image.open(io.BytesIO(fetch(u))).convert("RGB")
                except Exception:
                    continue
                if not ok_image(im):
                    continue
                w, h = im.size
                if max(w, h) > 1200:
                    k = 1200.0 / max(w, h)
                    im = im.resize((int(w * k), int(h * k)), Image.LANCZOS)
                n += 1
                im.save(os.path.join(d, "%d.jpg" % n), "JPEG", quality=86, optimize=True)
                ok += 1
    print("saved=%d" % ok)


if __name__ == "__main__":
    main()
