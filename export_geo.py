# -*- coding: utf-8 -*-
"""
把地图里的点位 / 路线导出成通用地理文件，供高德、Google Earth、GPS 设备等使用。

用法：python export_geo.py
产物：导出/<区域>/{点位.csv, 点位.kml, 点位.gpx, 路线-xxx.gpx}

关于坐标系（重要）：
  本项目的点位是 WGS-84（GPS 原始坐标）。
  高德 PC 端「轨迹导入」会自己把 WGS-84 纠偏成高德坐标（官方说明），
  所以这里一律导出 WGS-84，不做 GCJ-02 预转换——预转了会偏两次。
"""
import io
import os
import re
import csv
import json
import subprocess

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "导出")
TYPES = {
    "city": "城镇", "grassland": "草原", "wetland": "湿地", "lake": "湖泊",
    "forest": "山林", "village": "村落", "culture": "人文", "monument": "纪念地",
    "port": "口岸", "station": "车站", "ski": "冰雪",
}


def load_type_map():
    """从 app.js 抽出 TYPE_MAP，保证导出的类型和地图上显示的一致"""
    src = io.open(os.path.join(ROOT, "app.js"), encoding="utf-8").read()
    m = re.search(r"var TYPE_MAP = \{(.*?)\n  \};", src, re.S)
    if not m:
        return {}
    return dict(re.findall(r'"([\w-]+)"\s*:\s*"([\w-]+)"', m.group(1)))


def type_label(p, tmap):
    t = tmap.get(p.get("id")) or p.get("type") or "culture"
    if t in TYPES:
        return TYPES[t]
    return {"nature": "自然景观", "scenic": "景区", "town": "村镇"}.get(t, t)


def load_data():
    """用 node 跑一遍数据文件，把 POI / 路线 / 区域取出来（避免手写解析 JS）"""
    js = r"""
    global.window = {};
    ['pois','pois-wlb','pois-cbs','pois-nc','pois-zj','pois-zj-nature','pois-zjj','regions',
     'plan','plan-wlb','plan-cbs','plan-nc','plan-zj','plan-zjj','china-hubs'
    ].forEach(function (f) { try { require('./data/' + f + '.js'); } catch (e) {} });
    console.log(JSON.stringify({
      pois: window.POIS || [],
      routes: window.ROUTES || [],
      regions: window.REGIONS || {},
      hubs: window.CHINA_HUBS || []
    }));
    """
    tmp = os.path.join(ROOT, "_export_probe.js")
    io.open(tmp, "w", encoding="utf-8").write(js)
    try:
        out = subprocess.check_output(["node", "_export_probe.js"], cwd=ROOT)
        return json.loads(out.decode("utf-8"))
    finally:
        os.remove(tmp)


def safe(name):
    return re.sub(r'[\\/:*?"<>|·\s]+', "-", name).strip("-")


def esc(s):
    return (str(s or "")
            .replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            .replace('"', "&quot;"))


def write_csv(path, pois, tmap=None):
    with io.open(path, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["名称", "类型", "经度", "纬度", "标签", "门票", "建议时长", "最佳季节", "简介"])
        for p in pois:
            w.writerow([
                p.get("name", ""), type_label(p, tmap or {}),
                "%.6f" % p["lng"], "%.6f" % p["lat"],
                "/".join(p.get("tags") or []),
                p.get("ticket", ""), p.get("duration", ""), p.get("best", ""),
                p.get("intro", ""),
            ])


def write_kml(path, title, pois, routes=None, by_id=None):
    parts = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<kml xmlns="http://www.opengis.net/kml/2.2">',
             "<Document>", "<name>%s</name>" % esc(title)]

    parts.append("<Folder><name>点位</name>")
    for p in pois:
        desc = "<br/>".join(filter(None, [
            esc(p.get("intro")),
            ("门票：" + esc(p.get("ticket"))) if p.get("ticket") else "",
            ("建议：" + esc(p.get("duration"))) if p.get("duration") else "",
        ]))
        parts.append(
            "<Placemark><name>%s</name><description><![CDATA[%s]]></description>"
            "<Point><coordinates>%.6f,%.6f,0</coordinates></Point></Placemark>"
            % (esc(p.get("name")), desc, p["lng"], p["lat"]))
    parts.append("</Folder>")

    if routes and by_id:
        parts.append("<Folder><name>路线</name>")
        for r in routes:
            pts = [by_id[i] for i in r.get("stops", []) if i in by_id]
            if len(pts) < 2:
                continue
            coords = " ".join("%.6f,%.6f,0" % (p["lng"], p["lat"]) for p in pts)
            parts.append(
                "<Placemark><name>%s</name><LineString><tessellate>1</tessellate>"
                "<coordinates>%s</coordinates></LineString></Placemark>"
                % (esc(r.get("name")), coords))
        parts.append("</Folder>")

    parts += ["</Document>", "</kml>"]
    io.open(path, "w", encoding="utf-8", newline="\n").write("\n".join(parts))


def write_gpx_points(path, title, pois):
    parts = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<gpx version="1.1" creator="travel-map" xmlns="http://www.topografix.com/GPX/1/1">',
             "<metadata><name>%s</name></metadata>" % esc(title)]
    for p in pois:
        parts.append(
            '<wpt lat="%.6f" lon="%.6f"><name>%s</name><desc>%s</desc></wpt>'
            % (p["lat"], p["lng"], esc(p.get("name")), esc(p.get("intro", "")[:120])))
    parts.append("</gpx>")
    io.open(path, "w", encoding="utf-8", newline="\n").write("\n".join(parts))


def write_gpx_track(path, name, pts):
    parts = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<gpx version="1.1" creator="travel-map" xmlns="http://www.topografix.com/GPX/1/1">',
             "<trk><name>%s</name><trkseg>" % esc(name)]
    for p in pts:
        parts.append('<trkpt lat="%.6f" lon="%.6f"><name>%s</name></trkpt>'
                     % (p["lat"], p["lng"], esc(p.get("name"))))
    parts.append("</trkseg></trk></gpx>")
    io.open(path, "w", encoding="utf-8", newline="\n").write("\n".join(parts))


def main():
    data = load_data()
    pois, routes, regions, hubs = data["pois"], data["routes"], data["regions"], data["hubs"]
    by_id = {p["id"]: p for p in pois}
    tmap = load_type_map()

    os.makedirs(OUT, exist_ok=True)
    summary = []
    idx = 0

    for rid, r in regions.items():
        zones = r.get("poiRegions") or [rid]
        plist = [p for p in pois if p.get("region") in zones]
        if not plist:
            continue
        idx += 1
        folder = os.path.join(OUT, "%02d-%s" % (idx, safe(r.get("name", rid))))
        os.makedirs(folder, exist_ok=True)

        base = safe(r.get("name", rid))
        write_csv(os.path.join(folder, "点位.csv"), plist, tmap)
        write_kml(os.path.join(folder, "点位.kml"), r.get("name", rid), plist,
                  [x for x in routes if x.get("region") == rid], by_id)
        write_gpx_points(os.path.join(folder, "点位.gpx"), r.get("name", rid), plist)

        rlist = [x for x in routes if x.get("region") == rid]
        for rt in rlist:
            pts = [by_id[i] for i in rt.get("stops", []) if i in by_id]
            if len(pts) < 2:
                continue
            write_gpx_track(os.path.join(folder, "路线-%s.gpx" % safe(rt.get("name"))),
                            rt.get("name"), pts)

        summary.append((r.get("name", rid), len(plist), len(rlist)))

    # 全国交通枢纽单独一包
    if hubs:
        folder = os.path.join(OUT, "%02d-全国交通枢纽" % (idx + 1))
        os.makedirs(folder, exist_ok=True)
        hp = [{"name": h["name"], "type": "station", "lng": h["lng"], "lat": h["lat"],
               "tags": h.get("tags") or [], "intro": h.get("city", "")} for h in hubs]
        write_csv(os.path.join(folder, "枢纽.csv"), hp, tmap)
        write_kml(os.path.join(folder, "枢纽.kml"), "全国交通枢纽", hp)
        write_gpx_points(os.path.join(folder, "枢纽.gpx"), "全国交通枢纽", hp)
        summary.append(("全国交通枢纽", len(hp), 0))

    total_poi = sum(s[1] for s in summary)
    print("导出完成：%d 个区域 / %d 个点位" % (len(summary), total_poi))
    for name, n, rn in summary:
        print("  %-22s 点位 %3d   路线 %d" % (name, n, rn))


if __name__ == "__main__":
    main()
