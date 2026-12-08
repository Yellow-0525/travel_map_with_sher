# 把同目录的 Markdown 攻略转成可双击打开、可打印的单文件 HTML。
# 用法：python build_html.py
import io, re, os, html

SRC = "乌兰布统·冬季带娃5日攻略.md"
DST = "乌兰布统·冬季带娃5日攻略.html"

CSS = """
:root{--ink:#22201d;--muted:#6f6a63;--line:#e4ded3;--accent:#2f6f9f;--accent2:#c0562f;--bg:#faf8f3;--panel:#fff}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);
  font:16px/1.85 -apple-system,BlinkMacSystemFont,"Microsoft YaHei","PingFang SC",serif}
.wrap{max-width:820px;margin:0 auto;padding:48px 28px 80px}
h1{font-size:30px;line-height:1.3;margin:0 0 6px;letter-spacing:.01em}
h1+h1,h1+p{margin-top:0}
h2{font-size:20px;margin:44px 0 12px;padding-bottom:8px;border-bottom:2px solid var(--accent);
  color:var(--accent);letter-spacing:.02em}
h3{font-size:16.5px;margin:26px 0 8px;color:var(--ink)}
h3::before{content:"▍";color:var(--accent2);margin-right:6px;font-size:14px}
p{margin:0 0 14px}
blockquote{margin:18px 0;padding:12px 16px;border-left:4px solid var(--accent2);
  background:#fff;border-radius:0 8px 8px 0;color:var(--muted);font-size:14.5px}
blockquote p{margin:0 0 6px}
blockquote p:last-child{margin:0}
ul,ol{margin:0 0 16px;padding-left:24px}
li{margin:0 0 7px}
strong{color:#1a1815}
code{background:#efeae1;padding:1px 5px;border-radius:4px;font-size:13.5px}
pre{background:#262b30;color:#e6edf3;padding:14px 16px;border-radius:10px;overflow-x:auto;
  font:13px/1.7 Consolas,"Cascadia Mono",monospace;margin:0 0 18px}
table{width:100%;border-collapse:collapse;margin:0 0 20px;font-size:14.5px;background:var(--panel)}
th,td{border:1px solid var(--line);padding:9px 11px;text-align:left;vertical-align:top}
th{background:#f1ece2;font-weight:600;white-space:nowrap}
tbody tr:nth-child(even){background:#fdfcf9}
hr{border:0;border-top:1px dashed var(--line);margin:36px 0}
em{color:var(--muted);font-style:normal;font-size:14px}
@media print{
  body{background:#fff;font-size:12.5pt}
  .wrap{max-width:none;padding:0}
  h2{page-break-after:avoid}
  table,blockquote,pre{page-break-inside:avoid}
  a{color:inherit;text-decoration:none}
}
"""

def inline(s):
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"`(.+?)`", r"<code>\1</code>", s)
    s = re.sub(r"(?<!\*)\*([^*\n]+?)\*(?!\*)", r"<em>\1</em>", s)
    return s

def conv(md):
    lines = md.replace("\r\n", "\n").split("\n")
    out, i, n = [], 0, len(lines)
    while i < n:
        line = lines[i]
        s = line.strip()

        if s.startswith("```"):
            i += 1
            buf = []
            while i < n and not lines[i].strip().startswith("```"):
                buf.append(lines[i]); i += 1
            i += 1
            out.append("<pre>" + html.escape("\n".join(buf)) + "</pre>")
            continue

        if s == "---":
            out.append("<hr>"); i += 1; continue

        if not s:
            i += 1; continue

        m = re.match(r"^(#{1,4})\s+(.*)$", s)
        if m:
            lvl = len(m.group(1)); out.append(f"<h{lvl}>{inline(html.escape(m.group(2)))}</h{lvl}>")
            i += 1; continue

        if s.startswith(">"):
            buf = []
            while i < n and lines[i].strip().startswith(">"):
                buf.append(lines[i].strip()[1:].strip()); i += 1
            body = "".join(f"<p>{inline(html.escape(x))}</p>" for x in buf if x)
            out.append("<blockquote>" + body + "</blockquote>")
            continue

        if s.startswith("|") and s.endswith("|"):
            rows = []
            while i < n and lines[i].strip().startswith("|"):
                rows.append(lines[i].strip()); i += 1
            cells = [[c.strip() for c in r.strip("|").split("|")] for r in rows]
            head = cells[0]
            body = [r for r in cells[1:] if not re.match(r"^:?-{2,}:?$", r[0])]
            t = ["<table><thead><tr>"] + [f"<th>{inline(html.escape(c))}</th>" for c in head] + ["</tr></thead><tbody>"]
            for r in body:
                t.append("<tr>" + "".join(f"<td>{inline(html.escape(c))}</td>" for c in r) + "</tr>")
            t.append("</tbody></table>")
            out.append("".join(t))
            continue

        if re.match(r"^[-*]\s+", s):
            buf = []
            while i < n and re.match(r"^[-*]\s+", lines[i].strip()):
                buf.append(lines[i].strip()[2:].strip()); i += 1
            out.append("<ul>" + "".join(f"<li>{inline(html.escape(x))}</li>" for x in buf) + "</ul>")
            continue

        if re.match(r"^\d+\.\s+", s):
            buf = []
            while i < n and re.match(r"^\d+\.\s+", lines[i].strip()):
                buf.append(re.sub(r"^\d+\.\s+", "", lines[i].strip())); i += 1
            out.append("<ol>" + "".join(f"<li>{inline(html.escape(x))}</li>" for x in buf) + "</ol>")
            continue

        buf = []
        while i < n and lines[i].strip() and not re.match(r"^(#{1,4}\s|\||>|```|---|\s*[-*]\s|\s*\d+\.\s)", lines[i].strip()):
            buf.append(lines[i].strip()); i += 1
        out.append("<p>" + inline(html.escape(" ".join(buf))) + "</p>")
    return "\n".join(out)

md = io.open(SRC, encoding="utf-8").read()
title = md.split("\n", 1)[0].lstrip("# ").strip()
page = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<style>{CSS}</style>
</head>
<body>
<div class="wrap">
{conv(md)}
</div>
</body>
</html>
"""
io.open(DST, "w", encoding="utf-8", newline="\n").write(page)
print(f"{DST}  {os.path.getsize(DST)/1024:.1f} KB")
