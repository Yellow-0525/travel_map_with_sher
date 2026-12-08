"""按人工核对结果裁剪并重排图片。

用法: python prune.py <poi-id> <keep>   # keep 形如 2,3 或 1,2,3；空字符串表示全删
先把要留的重命名为 keep-<n>.jpg，删掉其余 jpg，再把 keep-* 依次改成 1.jpg 2.jpg ...
"""
import os, sys

ROOT = r"G:\桌面\申儿宝宝\呼伦贝尔"


def main():
    pid = sys.argv[1]
    keep = [x.strip() for x in (sys.argv[2] if len(sys.argv) > 2 else "").split(",") if x.strip()]
    d = os.path.join(ROOT, "assets", pid)
    if not os.path.isdir(d):
        print("no dir", pid)
        return
    files = sorted([f for f in os.listdir(d) if f.lower().endswith(".jpg") and not f.startswith("keep-")])
    if not keep:
        for f in files:
            os.remove(os.path.join(d, f))
        if not os.listdir(d):
            os.rmdir(d)
        print(pid, "全部删除")
        return

    pending = []
    for k in keep:
        src = os.path.join(d, "%s.jpg" % k)
        if os.path.exists(src):
            tmp = os.path.join(d, "keep-%s.jpg" % k)
            os.rename(src, tmp)
            pending.append(tmp)
    if not pending:
        print(pid, "no matching files", keep)
        return
    for f in [x for x in os.listdir(d) if x.lower().endswith(".jpg") and not x.startswith("keep-")]:
        os.remove(os.path.join(d, f))
    for i, src in enumerate(sorted(pending), 1):
        os.rename(src, os.path.join(d, "%d.jpg" % i))
    print(pid, "保留", len(pending), "张")


if __name__ == "__main__":
    main()
