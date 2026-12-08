/* 旅行地图 · 主逻辑
 * 依赖：data/geo.js（window.GEO）、data/pois.js（POIS）、
 *       data/regions.js（REGIONS）、data/plan.js（ROUTES / TRANSPORT）
 */
(function () {
  "use strict";

  var $ = function (s) { return document.querySelector(s); };
  var NS = "http://www.w3.org/2000/svg";

  /* ---------------- 基础工具 ---------------- */
  function mk(tag, attrs, text) {
    var e = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mercY(lat) {
    return Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI;
  }
  function P(lng, lat) { return [lng, -mercY(lat)]; }
  function haversine(a, b) {
    var R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLng = (b.lng - a.lng) * Math.PI / 180;
    var la1 = a.lat * Math.PI / 180, la2 = b.lat * Math.PI / 180;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  /* ---------------- 状态 ---------------- */
  var S = {
    region: REGIONS.hlbe, route: null, theme: "grass", poiId: null,
    layers: { admin: true, label: true, poi: true, route: true, dist: false, hub: true },
    tags: new Set(), measureOn: false, measure: [], fs: 1.25, tile: "off",
    view: { k: 1, tx: 0, ty: 0 }, vb: null
  };

  var svg = $("#map");
  var world = $("#world");
  var gCtx = $("#gCtx"), gDist = $("#gDist"), gLab = $("#gLabels"),
      gRoute = $("#gRoute"), gPoi = $("#gPoi"), gMeasure = $("#gMeasure"),
      gHub = $("#gHub");

  /* ---------------- 视图 ---------------- */
function setViewBox(region) {
    var bb = region.bbox;
    var a = P(bb[0], bb[1]), b = P(bb[2], bb[3]);
    var x0 = Math.min(a[0], b[0]), y0 = Math.min(a[1], b[1]);
    var w = Math.abs(b[0] - a[0]), h = Math.abs(b[1] - a[1]);
    var pad = Math.max(w, h) * 0.05;
    // 取景宽度要同时装下 bbox 的宽和高（viewBox 高度由屏幕比例决定）
    var sw = svg.clientWidth || 1000, sh = svg.clientHeight || 700;
    var aspect = sh / sw;
    var viewW = Math.max(w + pad * 2, (h + pad * 2) / aspect);
    S.base = { x: x0 - pad, y: y0 - pad, w: viewW, h: viewW * aspect };
    S.view = { cx: (x0 + w / 2), cy: (y0 + h / 2), w: viewW };
    lastW = S.view.w;
  }


  var lastW = 1;
  // 视图高度跟随「屏幕」宽高比，而不是区域 bbox 的宽高比。
  // 否则 viewBox 与元素比例不一致，SVG 会 letterbox，换算就跟底图对不上。
  function viewAspect() {
    var w = svg.clientWidth || 1000, h = (svg.clientHeight || 700);
    return h / w;
  }

function applyView() {
    var h = S.view.w * (viewAspect());
    svg.setAttribute("viewBox",
      (S.view.cx - S.view.w / 2) + " " + (S.view.cy - h / 2) + " " + S.view.w + " " + h);
    rescale();
    if (Math.abs(S.view.w - lastW) / lastW > 0.015) {
      lastW = S.view.w;
      if (gPoi.children.length) { drawPois(S.region); drawRoute(S.region); drawHubs(); }
    }
  }


  // 视图单位 -> 屏幕像素 的换算：viewBox 的宽度对应 svg 的实际像素宽
  var UP = 1;
function computeUP() { /* viewBox 宽度即坐标单位，不再需要额外换算 */ }


  // 屏幕像素 -> 视图单位（再除以缩放，保证放大时标注不变大）
  function zoomX() { return S.base.w / S.view.w; }
  // 1 个视图单位 = 多少屏幕像素。
  // SVG 默认 preserveAspectRatio=meet，实际缩放取宽高两方向的较小值，
  // 只用 clientWidth / view.w 会在宽高比不一致时算错，缩放时字还会越来越小。
  function unitPx() {
    var sw = svg.clientWidth || 1000;
    var sh = svg.clientHeight || 700;
    var vh = S.view.w * (viewAspect());
    var s = Math.min(sw / S.view.w, sh / Math.max(vh, 1e-6));
    return s > 0 ? s : 1;
  }
  function u(px) { return px / unitPx(); }
  // 文字专用：在像素基础上再乘全局字号系数
  function fpx(px) { return u(px * S.fs); }

  function rescale() {
    computeUP();
    var r = u(6), hr = u(13), sw = u(1.6);
    Array.prototype.forEach.call(gPoi.querySelectorAll(".dot"), function (c) {
      c.setAttribute("r", r);
      c.setAttribute("stroke-width", sw);
    });
    Array.prototype.forEach.call(gPoi.querySelectorAll(".hit"), function (c) {
      c.setAttribute("r", hr);
      c.setAttribute("stroke-width", 0);
    });
    Array.prototype.forEach.call(gPoi.querySelectorAll("text.lab"), function (t) {
      t.setAttribute("font-size", fpx(12));
      t.setAttribute("stroke-width", fpx(3));
      t.setAttribute("x", u(9));
      t.setAttribute("y", fpx(4));
    });
    Array.prototype.forEach.call(gPoi.querySelectorAll(".cl"), function (c) {
      c.setAttribute("r", u(10));
      c.setAttribute("stroke-width", u(1.4));
    });
    Array.prototype.forEach.call(gPoi.querySelectorAll(".cln"), function (t) {
      t.setAttribute("font-size", fpx(11));
      t.setAttribute("y", u(4));
    });
    Array.prototype.forEach.call(gPoi.querySelectorAll(".cll"), function (t) {
      t.setAttribute("font-size", fpx(12));
      t.setAttribute("x", u(16));
      t.setAttribute("y", fpx(4.2));
      t.setAttribute("stroke-width", fpx(3.4));
    });
    Array.prototype.forEach.call(gLab.querySelectorAll("text"), function (t) {
      t.setAttribute("font-size", fpx(10));
      t.setAttribute("stroke-width", fpx(2));
    });
    Array.prototype.forEach.call(gRoute.querySelectorAll("text"), function (t) {
      t.setAttribute("font-size", fpx(9));
    });
    if (S.tile && S.tile !== "off") pushViewToLeaflet();
    rescaleHubs();
    Array.prototype.forEach.call(gMeasure.querySelectorAll(".mlab"), function (t) {
      t.setAttribute("font-size", fpx(12));
      t.setAttribute("stroke-width", fpx(3));
    });
    layoutLabels();
  }

  /* ---------------- 点位标注重叠消隐 ----------------
   * 原来是一刀切「缩放 < 1.5 倍就全部隐藏」，稀疏区域明明有空位也不显示名字。
   * 现在改成逐点试放：按重要性排序（城市 > 名字短），能放下就显示，
   * 和已放下的文字、别的点、聚合气泡撞上就隐藏。缩放或改字号都会重新排。
   */
  function labelWidthPx(text, fs) {
    var w = 0;
    for (var i = 0; i < text.length; i++) {
      w += /[\x00-\xff]/.test(text.charAt(i)) ? fs * 0.55 : fs;
    }
    return w;
  }

  function layoutLabels() {
    if (!gPoi.children.length) return;
    var vb = svg.viewBox.baseVal;
    if (!vb || !vb.width) return;
    var rect = svg.getBoundingClientRect();
    var s = unitPx() || 1;
    var ox = rect.left + (rect.width - vb.width * s) / 2;
    var oy = rect.top + (rect.height - vb.height * s) / 2;
    var fs = 12 * S.fs;

    function toPx(g) {
      var m = /translate\(([-\d.]+)\s+([-\d.]+)\)/.exec(g.getAttribute("transform") || "");
      if (!m) return null;
      return [ox + (+m[1] - vb.x) * s, oy + (+m[2] - vb.y) * s];
    }
    function hit(a, b) {
      return !(a.x + a.w < b.x || a.x > b.x + b.w || a.y + a.h < b.y || a.y > b.y + b.h);
    }

    var dots = [];      // 所有点/气泡占的方块
    var placed = [];    // 已经放下的文字
    var items = [];

    // 聚合气泡：圆和它右边的地名先占住，且地名之间也去重
    Array.prototype.forEach.call(gPoi.querySelectorAll(".cluster"), function (g) {
      var p = toPx(g);
      if (!p) return;
      dots.push({ x: p[0] - 11, y: p[1] - 11, w: 22, h: 22 });
      var lab = g.querySelector(".cll");
      if (!lab) return;
      var box = { x: p[0] + u(15), y: p[1] - fs * 0.6, w: labelWidthPx(lab.textContent, fs), h: fs * 1.35 };
      var clash = placed.some(function (o) { return hit(box, o); });
      if (clash) { lab.style.display = "none"; return; }
      lab.style.display = "";
      placed.push(box);
    });

    // 单点：先收集，再按重要性依次试放
    Array.prototype.forEach.call(gPoi.querySelectorAll(".poi"), function (g) {
      var p = toPx(g);
      var t = g.querySelector("text.lab");
      if (!p || !t) return;
      dots.push({ x: p[0] - 8, y: p[1] - 8, w: 16, h: 16 });
      items.push({
        t: t, p: p,
        major: t.classList.contains("major"),
        pri: +(t.getAttribute("data-pri") || 0),
        w: labelWidthPx(t.textContent, fs)
      });
    });

    items.sort(function (a, b) {
      if (a.pri !== b.pri) return b.pri - a.pri;
      if (a.w !== b.w) return a.w - b.w;   // 同样重要时，短名字先放，长名字往后让
      return 0;
    });

    items.forEach(function (it) {
      var box = { x: it.p[0] + u(9), y: it.p[1] - fs * 0.62, w: it.w, h: fs * 1.35 };
      var collide = placed.some(function (o) { return hit(box, o); });
      if (!collide) {
        for (var i = 0; i < dots.length; i++) {
          var d = dots[i];
          // 自己的点跳过（按位置判断）
          if (Math.abs(d.x + 8 - it.p[0]) < 0.5 && Math.abs(d.y + 8 - it.p[1]) < 0.5) continue;
          if (hit(box, d)) { collide = true; break; }
        }
      }
      if (collide) { it.t.style.display = "none"; return; }
      it.t.style.display = "";
      placed.push(box);
    });
  }

  function toViewBox(clientX, clientY) {
    var p = svg.createSVGPoint();
    p.x = clientX; p.y = clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  }

  /* ---------------- 画地图 ---------------- */
  function geomToPath(geom) {
    var polys = geom.type === "MultiPolygon" ? geom.coordinates : [geom.coordinates];
    var d = "";
    for (var i = 0; i < polys.length; i++) {
      for (var j = 0; j < polys[i].length; j++) {
        var ring = polys[i][j];
        for (var k = 0; k < ring.length; k++) {
          var p = P(ring[k][0], ring[k][1]);
          d += (k === 0 ? "M" : "L") + p[0].toFixed(3) + " " + p[1].toFixed(3);
        }
        d += "Z";
      }
    }
    return d;
  }

  function drawBase(region) {
    gCtx.innerHTML = ""; gDist.innerHTML = ""; gLab.innerHTML = ""; gPoi.innerHTML = ""; gRoute.innerHTML = "";

    // 省级淡色底
    if (region.context && GEO[region.context]) {
      GEO[region.context].features.forEach(function (f) {
        gCtx.appendChild(mk("path", { d: geomToPath(f.geometry), "class": "ctx" }));
      });
    }

    // 主体行政区
    var feats = [];
    (region.geo || []).forEach(function (f) {
      if (GEO[f]) feats = feats.concat(GEO[f].features);
    });
    feats.forEach(function (f) {
      gDist.appendChild(mk("path", { d: geomToPath(f.geometry), "class": "dist" }));
    });

    // 地名
    if (S.layers.label) {
      feats.forEach(function (f) {
        var c = f.properties.center || f.properties.centroid;
        var name = f.properties.name;
        if (!c || !name) return;
        var p = P(c[0], c[1]);
        var t = mk("text", { x: p[0], y: p[1], "class": "dlab" }, name);
        gLab.appendChild(t);
      });
    }
    gLab.style.display = S.layers.label ? "" : "none";
    gDist.style.display = S.layers.admin ? "" : "none";
    gCtx.style.display = S.layers.admin ? "" : "none";
  }

  /* ---------------- 底图：Leaflet + 天地图，SVG 只做叠加层 ---------------- */
  var TDT_KEY = "321a83b77f7dc683d3d788d30218c2a8";
  var LF = { map: null, layer: null, label: null, busy: false };

  function tdtTemplate(name) {
    return "https://t{s}.tianditu.gov.cn/" + name + "_w/wmts?SERVICE=WMTS&REQUEST=GetTile" +
      "&VERSION=1.0.0&LAYER=" + name + "&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles" +
      "&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=" + TDT_KEY;
  }

  function mapZoomOf(vw) {
    var sw = svg.clientWidth || 1000;
    var scale = sw / vw;                    // 每度多少像素
    return Math.log(360 * scale / 256) / Math.LN2;
  }
  function viewWOf(zoom) {
    var sw = svg.clientWidth || 1000;
    return sw * 360 / (256 * Math.pow(2, zoom));
  }

  function ensureLeaflet() {
    if (LF.map) return;
    LF.map = L.map("leaf", {
      zoomControl: false, attributionControl: true, minZoom: 2, maxZoom: 16,
      zoomSnap: 0.25, wheelPxPerZoomLevel: 120
    }).setView([S.center ? S.center[1] : 49, S.center ? S.center[0] : 120], 6);
    LF.map.attributionControl.setPrefix(false);
    LF.map.on("move zoom", pushViewFromLeaflet);
  }

  function setTileSource(kind) {
    ensureLeaflet();
    if (LF.layer) { LF.map.removeLayer(LF.layer); LF.layer = null; }
    if (LF.label) { LF.map.removeLayer(LF.label); LF.label = null; }
    var opt = { subdomains: ["0", "1", "2", "3", "4", "5", "6", "7"], maxZoom: 16, minZoom: 2,
                attribution: "© 天地图" };
    if (kind === "ter") LF.layer = L.tileLayer(tdtTemplate("ter"), opt).addTo(LF.map);
    else if (kind === "sat") LF.layer = L.tileLayer(tdtTemplate("img"), opt).addTo(LF.map);
    else if (kind === "satlab") {
      LF.layer = L.tileLayer(tdtTemplate("img"), opt).addTo(LF.map);
      LF.label = L.tileLayer(tdtTemplate("cia"), opt).addTo(LF.map);
    }
  }

  // Leaflet 动了 -> 同步 SVG 的 viewBox
  function pushViewFromLeaflet() {
    if (LF.busy || S.tile === "off") return;
    var c = LF.map.getCenter(), z = LF.map.getZoom();
    S.view.w = viewWOf(z);
    S.view.cx = c.lng;
    S.view.cy = -mercY(c.lat);
    lastW = S.view.w;
    svg.setAttribute("viewBox", viewBoxString());
    rescale();
    if (gPoi.children.length) { drawPois(S.region); drawRoute(S.region); }
  }

  function viewBoxString() {
    var h = S.view.w * (viewAspect());
    return (S.view.cx - S.view.w / 2) + " " + (S.view.cy - h / 2) + " " + S.view.w + " " + h;
  }

  // 我的视图变了（切区域、点按钮）-> 同步 Leaflet
  function pushViewToLeaflet() {
    if (!LF.map || S.tile === "off") return;
    var lat = latFromMapY(S.view.cy), lng = S.view.cx, z = mapZoomOf(S.view.w);
    var c = LF.map.getCenter(), cz = LF.map.getZoom();
    if (Math.abs(c.lat - lat) < 1e-7 && Math.abs(c.lng - lng) < 1e-7 && Math.abs(cz - z) < 0.01) return;
    LF.busy = true;
    LF.map.invalidateSize();
    LF.map.setView([lat, lng], z, { animate: false });
    LF.busy = false;
  }

  function latFromMapY(my) {
    return Math.atan(Math.sinh(-my * Math.PI / 180)) * 180 / Math.PI;
  }

  function drawTiles() {
    var on = S.tile !== "off";
    $("#stage").classList.toggle("tiles", on);
    $("#map").classList.toggle("tiles", on);
    if (!on) return;
    ensureLeaflet();
    setTileSource(S.tile);
    LF.map.invalidateSize();
    pushViewToLeaflet();
  }

  /* ---------------- 全国交通态势 ---------------- */
  var CH = { sel: null, adj: null };

  function buildAdj() {
    var m = {};
    (CHINA_LINKS || []).forEach(function (e) {
      var a = e[0], b = e[1], mode = e[2];
      (m[a] = m[a] || []).push({ id: b, mode: mode });
      (m[b] = m[b] || []).push({ id: a, mode: mode });
    });
    CH.adj = m;
  }

  function hubById(id) {
    return (CHINA_HUBS || []).filter(function (h) { return h.id === id; })[0];
  }

  function drawChinaNet() {
    gHub.innerHTML = "";
    gPoi.innerHTML = "";
    gRoute.innerHTML = "";
    if (!CH.adj) buildAdj();

    var col = { air: "#2b7fd4", rail: "#6b5b4a" };

    if (CH.sel) {
      var from = hubById(CH.sel);
      (CH.adj[CH.sel] || []).forEach(function (lk) {
        var to = hubById(lk.id);
        if (!from || !to) return;
        var a = P(from.lng, from.lat), b = P(to.lng, to.lat);
        gHub.appendChild(mk("path", {
          d: "M" + a[0].toFixed(3) + " " + a[1].toFixed(3) + "L" + b[0].toFixed(3) + " " + b[1].toFixed(3),
          fill: "none", stroke: col[lk.mode] || "#999",
          "stroke-width": lk.mode === "air" ? 1.2 : 1.8,
          "stroke-dasharray": lk.mode === "air" ? "5 5" : "none",
          opacity: 0.55, "vector-effect": "non-scaling-stroke"
        }));
      });
    }

    (CHINA_HUBS || []).forEach(function (h) {
      var xy = P(h.lng, h.lat);
      var isSel = CH.sel === h.id;
      var isNb = CH.sel && (CH.adj[CH.sel] || []).some(function (x) { return x.id === h.id; });
      var g = mk("g", { "class": "chub", "data-id": h.id, transform: "translate(" + xy[0] + " " + xy[1] + ")" });
      g.appendChild(mk("circle", {
        cx: 0, cy: 0, r: u(isSel ? 6.4 : 4.6),
        fill: isSel ? "#d0342c" : (isNb ? "#e07a1f" : "#2f6f8f"),
        stroke: "#fff", "stroke-width": u(1.4),
        opacity: CH.sel && !isSel && !isNb ? 0.35 : 1
      }));
      var lab = mk("text", { x: u(8), y: u(3.6), "class": "chlab" }, h.name);
      lab.setAttribute("font-size", fpx(11));
      lab.setAttribute("stroke-width", fpx(3));
      if (CH.sel && !isSel && !isNb) lab.setAttribute("opacity", "0.35");
      g.appendChild(lab);
      g.appendChild(mk("title", null, h.name + "（点击查看直达）"));
      g.addEventListener("click", function (e) { e.stopPropagation(); selectHub(h.id); });
      gHub.appendChild(g);
    });
  }

  function selectHub(id) {
    CH.sel = (CH.sel === id) ? null : id;
    drawChinaNet();
    if (CH.sel) openHubPanel(CH.sel); else closePoi();
  }

  function openHubPanel(id) {
    var h = hubById(id);
    if (!h) return;
    if (!CH.adj) buildAdj();
    var links = (CH.adj[id] || []);
    var air = links.filter(function (x) { return x.mode === "air"; });
    var rail = links.filter(function (x) { return x.mode === "rail"; });

    function list(arr) {
      if (!arr.length) return "<p style='color:var(--muted);font-size:13px'>无</p>";
      return "<div class='hlist'>" + arr.map(function (x) {
        var t = hubById(x.id);
        if (!t) return "";
        return "<button class='hbtn' data-go='" + t.id + "'>" + esc(t.name) + '<span>' + t.city + "</span></button>";
      }).join("") + "</div>";
    }

    $("#panel").innerHTML =
      '<button class="close" id="pclose">关闭</button>' +
      "<h2>" + esc(h.name) + "</h2>" +
      '<div class="tags">' + (h.tags || []).map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") +
      "<span>枢纽</span></div>" +
      '<div class="kv"><b>城市</b><span>' + esc(h.city) + "</span></div>" +
      '<div class="kv"><b>直达</b><span>空中 ' + air.length + " · 铁路 " + rail.length + "</span></div>" +
      "<h3>能直飞的</h3>" + list(air) +
      "<h3>能直达的（高铁/铁路）</h3>" + list(rail) +
      '<div class="triptip"><b>说明</b><br>· 只收主要干线枢纽，不含支线与季节航班<br>' +
      "· 是「有没有直达」的关系示意，不是班次时刻表<br>· 点按钮可跳到该枢纽继续看</div>";

    $("#panel").classList.add("open");
    S.panelOpen = true;
    $("#pclose").onclick = function () { CH.sel = null; closePoi(); drawChinaNet(); };
    Array.prototype.forEach.call($("#panel").querySelectorAll("[data-go]"), function (b) {
      b.onclick = function () { selectHub(b.getAttribute("data-go")); };
    });
  }

  /* ---------------- 交通枢纽与干线 ---------------- */
  // 视野外的门户枢纽（机场 / 高铁站）：贴在当前视野边缘，标出该枢纽到区域中心的
  // 估算里程（直线 × 1.25，与路线里程同一口径）。这样小区域地图也能回答
  // 「从哪儿进来」，而不必为了塞进机场把取景拉到省域尺度。
  var GATE_PAD = 34;

  function viewBoxRect() {
    var vh = S.view.w * (viewAspect());
    return { x: S.view.cx - S.view.w / 2, y: S.view.cy - vh / 2, w: S.view.w, h: vh };
  }
  // 实际能看见的范围：viewBox 按 meet 缩放后，视口比 viewBox 宽就会露出更多两边，
  // 贴边标签要按「看见的范围」算，否则会贴在地图中间。
  function visRect() {
    var s = unitPx() || 1;
    var w = (svg.clientWidth || 1000) / s;
    var h = (svg.clientHeight || 700) / s;
    return { x: S.view.cx - w / 2, y: S.view.cy - h / 2, w: w, h: h };
  }
  function inView(xy, r) {
    r = r || visRect();
    return xy[0] > r.x && xy[0] < r.x + r.w && xy[1] > r.y && xy[1] < r.y + r.h;
  }
  function placeGates() {
    if (!S.gate || !S.gate.length) return;
    var r = visRect();
    var pad = u(GATE_PAD);
    var cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    var hw = Math.max(r.w / 2 - pad, 1e-6), hh = Math.max(r.h / 2 - pad, 1e-6);
    S.gate.forEach(function (it) {
      var p = P(it.hub.lng, it.hub.lat);
      var dx = p[0] - cx, dy = p[1] - cy;
      var k = Math.min(hw / Math.abs(dx || 1e-9), hh / Math.abs(dy || 1e-9));
      it.g.setAttribute("transform",
        "translate(" + (cx + dx * k).toFixed(3) + " " + (cy + dy * k).toFixed(3) + ")");
      var right = dx > 0;
      it.lab.setAttribute("x", right ? -u(10) : u(10));
      it.lab.setAttribute("text-anchor", right ? "end" : "start");
    });
  }

  function openTransport() {
    $("#tr").classList.add("open");
    renderTransport();
  }

  function drawHubs() {
    gHub.innerHTML = "";
    S.gate = [];
    if (!S.layers.hub || typeof HUBS === "undefined") { gHub.style.display = "none"; return; }
    gHub.style.display = "";

    // 只画属于当前区域的枢纽：带 regions 的按 regions 过滤，没写的（老数据）照旧全画
    var mine = HUBS.filter(function (h) {
      return !h.regions || h.regions.indexOf(S.region.id) >= 0;
    });
    var inRegion = {};
    mine.forEach(function (h) { inRegion[h.id] = true; });

    var byId = {};
    mine.forEach(function (h) { byId[h.id] = h; });

    // 干线
    (HUB_LINKS || []).forEach(function (lk) {
      var pts = lk.path.map(function (id) {
        var h = byId[id];
        return h ? P(h.lng, h.lat) : null;
      }).filter(Boolean);
      if (pts.length < 2) return;
      var d = "M" + pts[0][0].toFixed(3) + " " + pts[0][1].toFixed(3);
      for (var i = 1; i < pts.length; i++) d += "L" + pts[i][0].toFixed(3) + " " + pts[i][1].toFixed(3);
      gHub.appendChild(mk("path", {
        d: d,
        "class": "hublink" + (lk.mode === "air" ? " air" : ""),
        stroke: lk.mode === "air" ? "#7aa7d0" : "#b08a5a",
        "stroke-dasharray": lk.mode === "air" ? "7 6" : "none"
      }));
      gHub.appendChild(mk("title", null, lk.name + (lk.mode === "air" ? "（航线）" : "（铁路）")));
    });

    // 站点
    var rect = visRect();
    mine.forEach(function (h) {
      var xy = P(h.lng, h.lat);

      // 视野外的门户枢纽 → 贴边标签，不当普通站点画
      if (h.gateway && !inView(xy, rect)) {
        var c0 = S.region.center || [h.lng, h.lat];
        var km = Math.round(haversine(h, { lng: c0[0], lat: c0[1] }) * 1.25 / 10) * 10;
        var g0 = mk("g", { "class": "gate" });
        var inn = mk("g", { "class": "gt" });
        if (h.type === "air") {
          inn.appendChild(mk("path", { d: "M0,-5 L4.6,3.2 L-4.6,3.2 Z", fill: "#2b7fd4", stroke: "#fff", "stroke-width": 1 }));
        } else {
          inn.appendChild(mk("rect", { x: -3.6, y: -3.6, width: 7.2, height: 7.2, rx: 1.4,
            fill: "#6b5b4a", stroke: "#fff", "stroke-width": 1 }));
        }
        g0.appendChild(inn);
        // 标签不放进 scale(px) 的组里，否则会被缩到看不见
        var lab0 = mk("text", { y: u(4), "class": "gatelab" },
          (h.type === "air" ? h.name : h.name.replace("站", "")) + " · ≈" + km + "km");
        g0.appendChild(lab0);
        g0.appendChild(mk("title", null, h.name + "：在地图视野外，约 " + km + " km（直线 ×1.25）。点一下看交通方案"));
        g0.addEventListener("click", function (e) { e.stopPropagation(); openTransport(); });
        gHub.appendChild(g0);
        S.gate.push({ hub: h, g: g0, inner: inn, lab: lab0 });
        return;
      }

      var g = mk("g", { "class": "hub", transform: "translate(" + xy[0] + " " + xy[1] + ")" });
      if (h.type === "air") {
        g.appendChild(mk("path", { d: "M0,-5 L4.6,3.2 L-4.6,3.2 Z", fill: "#2b7fd4", stroke: "#fff", "stroke-width": 1 }));
      } else {
        g.appendChild(mk("rect", { x: -3.6, y: -3.6, width: 7.2, height: 7.2, rx: 1.4,
          fill: "#6b5b4a", stroke: "#fff", "stroke-width": 1 }));
      }
      var lab = mk("text", { x: 6.5, y: 3, "class": "hublab" }, h.type === "air" ? h.code : h.name.replace("站", ""));
      g.appendChild(lab);
      var kind = h.type === "air" ? "机场" : "火车站";
      var bits = [h.name + (h.code ? "（" + h.code + "）" : ""), kind];
      g.appendChild(mk("title", null, bits.join(" · ")));
      gHub.appendChild(g);
    });
    rescaleHubs();
  }

  function rescaleHubs() {
    var px = function (n) { return n / unitPx(); };
    if (gHub.children.length) gHub.classList.toggle("hideHubLab", zoomX() < 1.25);
    Array.prototype.forEach.call(gHub.querySelectorAll(".hub"), function (g) {
      var s = px(1);
      g.setAttribute("transform", g.getAttribute("transform").replace(/scale\([^)]*\)/, "") + " scale(" + s.toFixed(4) + ")");
    });
    Array.prototype.forEach.call(gHub.querySelectorAll(".gate .gt"), function (g) {
      g.setAttribute("transform", "scale(" + px(1).toFixed(4) + ")");
    });
    // .hub 内部的文字在 scale(px(1)) 组里，用「本地像素」写就能落在屏幕像素上；
    // .gatelab 不在缩放组里，得走 px() 换算。
    Array.prototype.forEach.call(gHub.querySelectorAll(".hublab"), function (t) {
      t.setAttribute("font-size", (10.5 * S.fs).toFixed(2));
      t.setAttribute("stroke-width", (2.6 * S.fs).toFixed(2));
    });
    Array.prototype.forEach.call(gHub.querySelectorAll(".gatelab"), function (t) {
      t.setAttribute("font-size", px(11 * S.fs));
      t.setAttribute("stroke-width", px(3 * S.fs));
    });
    placeGates();
  }

  function drawPois(region) {
    gPoi.innerHTML = "";
    if (!S.layers.poi) { gPoi.style.display = "none"; return; }
    gPoi.style.display = "";

    var list = regionPois();
    // 网格聚类：格边长 = 屏幕 30px 对应的视图单位。
    // 比贪心合并稳定：不会「链式」把一串点粘成一个簇，放大时格子变小会自然拆开。
    // 深度放大时把格子缩小，避免真正相邻的两个点永远分不开
    var cell = u(zoomX() >= 5 ? 14 : 30);
    var grid = {}, clusters = [];
    list.forEach(function (p) {
      var xy = P(p.lng, p.lat);
      var gx = Math.floor(xy[0] / cell), gy = Math.floor(xy[1] / cell);
      var key = gx + "_" + gy;
      if (!grid[key]) { grid[key] = { x: 0, y: 0, items: [] }; clusters.push(grid[key]); }
      grid[key].items.push(p);
      grid[key].x += xy[0];
      grid[key].y += xy[1];
    });
    clusters.forEach(function (c) { c.x /= c.items.length; c.y /= c.items.length; });

    clusters.forEach(function (c) {
      if (c.items.length === 1) {
        var p = c.items[0];
        var g = mk("g", { "class": "poi", "data-id": p.id, transform: "translate(" + c.x + " " + c.y + ")" });
        var dot = mk("circle", { cx: 0, cy: 0, r: 6, "class": "dot" });
        dot.setAttribute("fill", poiColor(p));
        g.appendChild(dot);
        g.appendChild(mk("circle", { cx: 0, cy: 0, r: 13, "class": "hit" }));
        var isCity = poiType(p) === "city";
        var lab = mk("text", { x: 6, y: 3, "class": isCity ? "lab major" : "lab" }, p.name);
        // 排标注时的优先级：城市 > 必去/世界遗产 > 其它
        var strong = (p.tags || []).some(function (t) { return t === "必去" || t === "世界遗产"; });
        lab.setAttribute("data-pri", isCity ? "2" : (strong ? "1" : "0"));
        g.appendChild(lab);
        g.appendChild(mk("title", null, p.name));
        g.addEventListener("click", function (e) {
          e.stopPropagation();
          if (S.measureOn) { measurePick(p); return; }
          openPoi(p.id);
        });
        gPoi.appendChild(g);
      } else {
        var g2 = mk("g", { "class": "cluster", transform: "translate(" + c.x + " " + c.y + ")" });
        g2.appendChild(mk("circle", { cx: 0, cy: 0, r: 9, "class": "cl" }));
        g2.appendChild(mk("text", { x: 0, y: 0, "class": "cln" }, String(c.items.length)));
        g2.appendChild(mk("title", null, c.items.map(function (x) { return x.name; }).join("、")));
        var labelItem = c.items.filter(function (x) { return poiType(x) === "city"; })[0] ||
          c.items.slice().sort(function (a, b) { return a.name.length - b.name.length; })[0];
        g2.appendChild(mk("text", { x: 0, y: 0, "class": "cll" }, labelItem.name.replace(/（.*?）/g, "")));
        g2.addEventListener("click", function (e) { e.stopPropagation(); zoomToItems(c.items); });
        gPoi.appendChild(g2);
      }
    });
    rescale();
  }

function zoomToItems(items) {
    var xs = [], ys = [];
    items.forEach(function (p) { var q = P(p.lng, p.lat); xs.push(q[0]); ys.push(q[1]); });

    // 找簇内最近的两点，据此算出「放大到多少才能拆开」
    var minD = Infinity;
    for (var i = 0; i < items.length; i++) {
      for (var j = i + 1; j < items.length; j++) {
        var a = P(items[i].lng, items[i].lat), b = P(items[j].lng, items[j].lat);
        var d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (d > 0 && d < minD) minD = d;
      }
    }

    var cw = svg.clientWidth || 1000;
    var target = S.base.w / 2.6;              // 至少放大 2.6 倍
    if (isFinite(minD)) target = Math.min(target, minD * cw / 42);  // 最近两点隔开 42px
    S.view.w = clamp(target, S.base.w / 10, S.base.w / 1.5);
    S.view.cx = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2;
    S.view.cy = (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2;
    applyView();
  }


  function drawRoute(region) {
    gRoute.innerHTML = "";
    var r = S.route;
    if (!r || r.region !== region.id) return;
    var byId = {};
    POIS.forEach(function (p) { byId[p.id] = p; });
    var raw = r.stops.map(function (id) { return byId[id]; }).filter(Boolean);
    if (raw.length < 2) return;

    var pts = raw.map(function (p) { return P(p.lng, p.lat); });

    // 直线逐点连接：每条线段都起止于点位，不做抽稀
    var d = "M" + pts[0][0].toFixed(3) + " " + pts[0][1].toFixed(3);
    for (var i = 1; i < pts.length; i++) {
      d += "L" + pts[i][0].toFixed(3) + " " + pts[i][1].toFixed(3);
    }

    gRoute.appendChild(mk("path", {
      d: d, "class": "route" + (S.theme === "ink" ? " dash" : ""), stroke: r.color
    }));

    // 方向箭头：取每段中点、按该段角度旋转，直线下必然落在线上
    var a = u(4.2);
    for (var q = 1; q < pts.length; q++) {
      var p0 = pts[q - 1], p1 = pts[q];
      var segLen = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      if (segLen < u(16)) continue;
      var mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
      var ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI;
      gRoute.appendChild(mk("path", {
        d: "M0," + (-a) + "L" + (a * 1.7) + ",0L0," + a + "Z",
        fill: r.color, "class": "arrow",
        transform: "translate(" + mx.toFixed(3) + " " + my.toFixed(3) + ") rotate(" + ang.toFixed(1) + ")"
      }));
    }

    if (S.layers.dist && zoomX() >= 1.6) {
      for (var n = 1; n < pts.length; n++) {
        var a = byId[r.stops[n - 1]], b = byId[r.stops[n]];
        if (!a || !b) continue;
        var km = Math.round(haversine(a, b) * 1.25);
        var mx2 = (pts[n - 1][0] + pts[n][0]) / 2, my2 = (pts[n - 1][1] + pts[n][1]) / 2;
        gRoute.appendChild(mk("text", { x: mx2, y: my2 - 3, "class": "seglab" }, km + "km"));
      }
    }
    gRoute.style.display = S.layers.route ? "" : "none";
    rescale();
  }

  function routeStats(r) {
    var byId = {};
    POIS.forEach(function (p) { byId[p.id] = p; });
    var km = 0;
    for (var i = 1; i < r.stops.length; i++) {
      var a = byId[r.stops[i - 1]], b = byId[r.stops[i]];
      if (a && b) km += haversine(a, b) * 1.25;
    }
    return { km: Math.round(km), h: Math.round(km / 55) };
  }

  // 城市线路里程短，按小时取整会变成「约 0 小时」，不到 1 小时就换成分钟
  function fmtDrive(km) {
    var h = km / 55;
    return h < 1 ? Math.max(5, Math.round(h * 60)) + " 分钟" : Math.round(h) + " 小时";
  }

  /* ---------------- 测距 ---------------- */
  function clearMeasure() {
    S.measure = [];
    gMeasure.innerHTML = "";
    var out = $("#measureOut");
    if (out) out.textContent = S.measureOn ? "点两个点位开始测距" : "";
  }

  function measurePick(p) {
    if (S.measure.length >= 2) { S.measure = []; gMeasure.innerHTML = ""; }
    S.measure.push(p.id);
    drawMeasure();
  }

  function drawMeasure() {
    gMeasure.innerHTML = "";
    var out = $("#measureOut");
    if (S.measure.length === 1) {
      var a0 = POIS.filter(function (x) { return x.id === S.measure[0]; })[0];
      var q0 = P(a0.lng, a0.lat);
      gMeasure.appendChild(mk("circle", { cx: q0[0], cy: q0[1], r: u(7), fill: "#d0342c", opacity: ".9" }));
      if (out) out.textContent = "已选 " + a0.name + "，再点一个点位";
      return;
    }
    if (S.measure.length !== 2) { if (out) out.textContent = "点两个点位开始测距"; return; }

    var A = POIS.filter(function (x) { return x.id === S.measure[0]; })[0];
    var B = POIS.filter(function (x) { return x.id === S.measure[1]; })[0];
    var a = P(A.lng, A.lat), b = P(B.lng, B.lat);
    var km = Math.round(haversine(A, B) * 1.25);
    var hh = km / 55;

    gMeasure.appendChild(mk("path", {
      d: "M" + a[0] + " " + a[1] + "L" + b[0] + " " + b[1], "class": "mline"
    }));
    [a, b].forEach(function (q) {
      gMeasure.appendChild(mk("circle", { cx: q[0], cy: q[1], r: u(6), fill: "#d0342c", opacity: ".9" }));
    });
    gMeasure.appendChild(mk("text", {
      x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 - u(8),
      "class": "mlab", "font-size": u(11), "stroke-width": u(3)
    }, km + " km · 约 " + (hh < 1 ? Math.round(hh * 60) + " 分钟" : hh.toFixed(1) + " 小时")));

    if (out) out.textContent = A.name + " → " + B.name + "：" + km + " km（直线 ×1.25 折算公路）";
  }

  /* ---------------- 详情面板 ---------------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]; }); }

  function openPoi(id) {
    var p = null;
    POIS.forEach(function (x) { if (x.id === id) p = x; });
    if (!p) return;
    S.poiId = id;
    Array.prototype.forEach.call(gPoi.querySelectorAll(".poi"), function (g) {
      g.classList.toggle("sel", g.getAttribute("data-id") === id);
    });

    var html = "";
    html += '<div style="position:relative">';
    html += '<button class="btn" id="pClose" style="position:absolute;right:0;top:-4px;width:auto;padding:3px 10px">关闭</button>';
    html += '<h2>' + esc(p.name) + "</h2>";
    html += '<div class="tags">' + (p.tags || []).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>";
    html += "<p>" + esc(p.intro) + "</p>";

    html += "<h3>亮点</h3><ul>" + (p.highlights || []).map(function (h) { return "<li>" + esc(h) + "</li>"; }).join("") + "</ul>";

    html += "<h3>实用信息</h3>";
    html += '<div class="kv"><span class="k">门票</span><span>' + esc(p.ticket) + "</span></div>";
    html += '<div class="kv"><span class="k">开放</span><span>' + esc(p.hours) + "</span></div>";
    html += '<div class="kv"><span class="k">建议</span><span>' + esc(p.duration) + "</span></div>";
    html += '<div class="kv"><span class="k">最佳</span><span>' + esc(p.best) + "</span></div>";
    html += '<div class="kv"><span class="k">怎么去</span><span>' + esc(p.transport) + "</span></div>";

    if (p.tips && p.tips.length) {
      html += "<h3>注意</h3><ul>" + p.tips.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
    }

    var stays = (window.POI_STAYS || {})[p.id];
    if (stays && stays.length) {
      html += "<h3>推荐住宿</h3>";
      stays.forEach(function (st) {
        html += "<div class='stay'>";
        html += "<div class='sname'>" + esc(st.name) + "<span class='sprice'>" + esc(st.price) + "</span></div>";
        if (st.tags && st.tags.length) {
          html += "<div class='stags'>" + st.tags.map(function (x) { return "<i>" + esc(x) + "</i>"; }).join("") + "</div>";
        }
        if (st.note) html += "<div class='snote'>" + esc(st.note) + "</div>";
        if (st.source) html += "<div class='ssrc'>" + esc(st.source) + "</div>";
        html += "</div>";
      });
    }

    var notes = (window.POI_NOTES || {})[p.id];
    if (notes && notes.length) {
      html += "<h3>攻略补充</h3><ul class='notes'>" +
        notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul>";
    }

    html += "<h3>实景</h3><div class='gal' id='gal'></div>";

    if (window.TRIP_TIPS && window.TRIP_TIPS.length) {
      html += "<div class='triptip'><b>行前提醒</b><br>" +
        window.TRIP_TIPS.map(function (x) { return "· " + esc(x); }).join("<br>") + "</div>";
    }
    html += "</div>";

    var panel = $("#panel");
    panel.innerHTML = html;
    panel.classList.add("open");
    $("#pClose").onclick = closePoi;

    buildGallery(p);
    renderList();
  }

  function closePoi() {
    S.poiId = null;
    $("#panel").classList.remove("open");
    Array.prototype.forEach.call(gPoi.querySelectorAll(".poi"), function (g) { g.classList.remove("sel"); });
  }

  /* ---------------- 中国小图 ---------------- */
  function drawChina(region) {
    var box = $("#chinaMap");
    box.innerHTML = "";
    var W = 240, H = 170, pad = 8;
    var china = GEO["china.json"];
    if (!china) return;

    function fit(feats) {
      var minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
      feats.forEach(function (f) {
        var polys = f.geometry.type === "MultiPolygon" ? f.geometry.coordinates : [f.geometry.coordinates];
        polys.forEach(function (poly) {
          poly.forEach(function (ring) {
            ring.forEach(function (pt) {
              var p = P(pt[0], pt[1]);
              if (p[0] < minx) minx = p[0];
              if (p[0] > maxx) maxx = p[0];
              if (p[1] < miny) miny = p[1];
              if (p[1] > maxy) maxy = p[1];
            });
          });
        });
      });
      var s = Math.min((W - pad * 2) / (maxx - minx), (H - pad * 2) / (maxy - miny));
      return {
        s: s,
        tx: pad - minx * s + ((W - pad * 2) - (maxx - minx) * s) / 2,
        ty: pad - miny * s + ((H - pad * 2) - (maxy - miny) * s) / 2
      };
    }

    var t = fit(china.features);
    function tr(p) { return [p[0] * t.s + t.tx, p[1] * t.s + t.ty]; }
    function pathOf(geom) {
      var polys = geom.type === "MultiPolygon" ? geom.coordinates : [geom.coordinates];
      var d = "";
      polys.forEach(function (poly) {
        poly.forEach(function (ring) {
          ring.forEach(function (pt, i) {
            var q = tr(P(pt[0], pt[1]));
            d += (i === 0 ? "M" : "L") + q[0].toFixed(2) + " " + q[1].toFixed(2);
          });
          d += "Z";
        });
      });
      return d;
    }

    china.features.forEach(function (f) {
      box.appendChild(mk("path", {
        d: pathOf(f.geometry), fill: "#dfe7dc", stroke: "#9aa894", "stroke-width": .6
      }));
    });

    if (region.chinaHighlight && GEO[region.chinaHighlight]) {
      GEO[region.chinaHighlight].features.forEach(function (f) {
        box.appendChild(mk("path", {
          d: pathOf(f.geometry), fill: "rgba(47,143,107,.55)", stroke: "#2f8f6b", "stroke-width": .7
        }));
      });
    }

    var c = tr(P(region.center[0], region.center[1]));
    box.appendChild(mk("circle", { cx: c[0], cy: c[1], r: 3.2, fill: "#d0342c", stroke: "#fff", "stroke-width": 1 }));
  }

  /* ---------------- 交通抽屉 ---------------- */
  /* ---------------- 班次库（本地可编辑） ---------------- */
  // 交通窗格按区域取：data/plan-wlb.js 里用 window.TRANSPORTS[区域id] 追加，
  // 没配的区域回落到 plan.js 内置的呼伦贝尔数据，老区域行为不变。
  function curT() {
    return (window.TRANSPORTS && window.TRANSPORTS[S.region.id]) || TRANSPORT;
  }

  var TKEY = "transport:custom";
  var editingId = null;

  function getCustom() {
    try { return JSON.parse(localStorage.getItem(TKEY) || "[]"); } catch (e) { return []; }
  }
  function setCustom(arr) {
    try { localStorage.setItem(TKEY, JSON.stringify(arr)); return true; }
    catch (e) { alert("浏览器存储已满，删几条再加"); return false; }
  }

  function parseLegs(txt) {
    return String(txt || "").split("\n").map(function (line) {
      var parts = line.split("|").map(function (s) { return s.trim(); });
      if (!parts[0]) return null;
      return { way: parts[0], dur: parts[1] || "", note: parts[2] || "" };
    }).filter(Boolean);
  }

  function customCard(p) {
    var h = '<div class="plan mine"><div class="row1"><span class="ttl">' + esc(p.title) + '</span>' +
      '<span class="lvl">我的</span></div>';
    h += '<div class="meta">总耗时 ' + esc(p.total || "—") + "　·　参考价 " + esc(p.price || "—") + "</div>";
    if (p.legs && p.legs.length) {
      h += "<ol>" + p.legs.map(function (l) {
        return "<li><b>" + esc(l.way) + "</b>　" + esc(l.dur) +
          (l.note ? "<br><span style='color:var(--muted)'>" + esc(l.note) + "</span>" : "") + "</li>";
      }).join("") + "</ol>";
    }
    if (p.tip) h += '<div class="tip">' + esc(p.tip) + "</div>";
    h += '<div class="facts"><button data-edit="' + p.id + '">编辑</button>' +
      '<button data-del="' + p.id + '">删除</button></div></div>';
    return h;
  }

  function formHtml(originId, p) {
    var origins = curT().origins;
    var h = '<div class="tform"><div class="fttl">' + (p ? "编辑班次" : "添加班次") + "</div>";
    h += '<div class="frow"><label>出发地</label><select id="fFrom">' +
      origins.map(function (o) {
        var sel = (p ? p.from : originId) === o.id ? " selected" : "";
        return '<option value="' + o.id + '"' + sel + ">" + esc(o.name) + "</option>";
      }).join("") + "</select></div>";
    h += '<div class="frow"><label>方式</label><select id="fMode">' +
      ["air:飞机", "rail:火车", "bus:客车"].map(function (x) {
        var kv = x.split(":");
        return '<option value="' + kv[0] + '"' + (p && p.mode === kv[0] ? " selected" : "") + ">" + kv[1] + "</option>";
      }).join("") + "</select></div>";
    h += '<div class="frow"><label>标题</label><input id="fTitle" placeholder="长沙南 → 海拉尔（高铁+飞机）" value="' + esc(p ? p.title : "") + '"></div>';
    h += '<div class="frow"><label>总耗时</label><input id="fTotal" placeholder="8–10 小时" value="' + esc(p ? p.total : "") + '"></div>';
    h += '<div class="frow"><label>参考价</label><input id="fPrice" placeholder="¥900–1500" value="' + esc(p ? p.price : "") + '"></div>';
    h += '<div class="frow"><label>分段</label><textarea id="fLegs" rows="4" placeholder="每行一段：方式 | 时长 | 备注">' +
      esc(p && p.legs ? p.legs.map(function (l) { return [l.way, l.dur, l.note].filter(Boolean).join(" | "); }).join("\n") : "") +
      "</textarea></div>";
    h += '<div class="frow"><label>提示</label><input id="fTip" placeholder="可选" value="' + esc(p ? p.tip : "") + '"></div>';
    h += '<div class="facts"><button class="primary" id="fSave">保存</button>' +
      '<button id="fCancel">取消</button></div></div>';
    return h;
  }

  function renderTransport(originId) {
    var body = $("#trBody");
    var T = curT();
    var dest = T.dest;
    var origins = T.origins;
    var oid = originId || origins[0].id;

    var plans = T.plans.filter(function (p) { return p.from === oid; });
    var mine = getCustom().filter(function (p) { return p.from === oid; });

    var h = "";
    h += '<div class="hint">目的地：<b>' + esc(dest.city) + "</b>　机场：" + esc(dest.airport) +
      "　火车站：" + esc(dest.station) + "<br>" + esc(dest.note) +
      "<br>内置条目的价格是经验区间，<b>不是实时票价</b>；自己录入的条目存在本机浏览器。</div>";

    h += '<div class="tbar"><span style="font-size:12.5px;color:var(--muted)">出发地</span>' +
      '<select id="trOrigin" style="width:190px">' +
      origins.map(function (o) {
        return '<option value="' + o.id + '"' + (o.id === oid ? " selected" : "") + ">" + esc(o.name) + "</option>";
      }).join("") + "</select>" +
      '<button class="small" id="addPlan">＋ 添加班次</button>' +
      '<button class="small" id="expPlan">导出</button>' +
      '<button class="small" id="impPlan">导入</button></div><div id="formSlot"></div>';

    if (mine.length) {
      h += "<h3 class='sec'>我的班次（" + mine.length + "）</h3>";
      mine.forEach(function (p) { h += customCard(p); });
    }

    h += "<h3 class='sec'>内置参考</h3>";
    plans.forEach(function (p) {
      h += '<div class="plan"><div class="row1"><span class="ttl">' + esc(p.title) +
        '</span><span class="lvl">' + esc(p.level) + "</span></div>";
      h += '<div class="meta">总耗时 ' + esc(p.total) + "　·　参考价 " + esc(p.price) + "</div>";
      h += "<ol>" + p.legs.map(function (l) {
        return "<li><b>" + esc(l.way) + "</b>　" + esc(l.dur) +
          "<br><span style='color:var(--muted)'>" + esc(l.note) + "</span></li>";
      }).join("") + "</ol>";
      if (p.tip) h += '<div class="tip">' + esc(p.tip) + "</div>";
      h += "</div>";
    });

    h += "<h3 class='sec'>到了当地怎么走</h3>";
    h += '<div style="display:grid;gap:8px">' + T.local.map(function (l) {
      return '<div style="border:1px solid var(--line);border-radius:9px;padding:9px 12px;font-size:12.5px">' +
        "<b>" + esc(l.mode) + "</b>　" + esc(l.price) +
        '<div style="color:var(--muted);margin-top:3px">' + esc(l.note) + "</div></div>";
    }).join("") + "</div>";

    h += "<h3 class='sec'>查询实时票</h3>";
    h += '<div class="links">' + TRANSPORT_LINKS.map(function (l) {
      return '<a href="' + l.url + '" target="_blank" rel="noopener">' + esc(l.name) + "</a>";
    }).join("") + "</div>";

    body.innerHTML = h;

    $("#trOrigin").onchange = function () { editingId = null; renderTransport(this.value); };

    $("#addPlan").onclick = function () {
      editingId = null;
      $("#formSlot").innerHTML = formHtml(oid, null);
      bindForm(oid);
    };

    Array.prototype.forEach.call(body.querySelectorAll("[data-edit]"), function (b) {
      b.onclick = function () {
        var id = b.getAttribute("data-edit");
        var p = getCustom().filter(function (x) { return x.id === id; })[0];
        editingId = id;
        $("#formSlot").innerHTML = formHtml(oid, p);
        bindForm(oid);
      };
    });

    Array.prototype.forEach.call(body.querySelectorAll("[data-del]"), function (b) {
      b.onclick = function () {
        if (!confirm("删除这条班次？")) return;
        var id = b.getAttribute("data-del");
        setCustom(getCustom().filter(function (x) { return x.id !== id; }));
        renderTransport(oid);
      };
    });

    $("#expPlan").onclick = function () {
      var blob = new Blob([JSON.stringify(getCustom(), null, 2)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "班次库.json";
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
    };

    $("#impPlan").onclick = function () {
      var inp = document.createElement("input");
      inp.type = "file"; inp.accept = ".json,application/json";
      inp.onchange = function () {
        var f = inp.files[0];
        if (!f) return;
        var fr = new FileReader();
        fr.onload = function () {
          try {
            var arr = JSON.parse(fr.result);
            if (!Array.isArray(arr)) throw new Error("格式不对");
            var cur = getCustom();
            arr.forEach(function (p) {
              p.id = p.id || ("c" + Date.now() + Math.random().toString(36).slice(2, 6));
              cur.push(p);
            });
            setCustom(cur);
            renderTransport(oid);
          } catch (e) { alert("导入失败：" + e.message); }
        };
        fr.readAsText(f);
      };
      inp.click();
    };
  }

  function bindForm(oid) {
    $("#fCancel").onclick = function () { $("#formSlot").innerHTML = ""; };
    $("#fSave").onclick = function () {
      var title = $("#fTitle").value.trim();
      if (!title) { alert("标题不能为空"); return; }
      var rec = {
        id: editingId || ("c" + Date.now() + Math.random().toString(36).slice(2, 6)),
        from: $("#fFrom").value,
        mode: $("#fMode").value,
        title: title,
        total: $("#fTotal").value.trim(),
        price: $("#fPrice").value.trim(),
        legs: parseLegs($("#fLegs").value),
        tip: $("#fTip").value.trim(),
        updatedAt: Date.now()
      };
      var arr = getCustom();
      var i = -1;
      arr.forEach(function (x, k) { if (x.id === rec.id) i = k; });
      if (i >= 0) arr[i] = rec; else arr.push(rec);
      if (setCustom(arr)) { editingId = null; renderTransport(rec.from); }
    };
  }

  /* ---------------- 侧栏 ---------------- */
  function renderRegions() {
    var sel = $("#regionSel");
    sel.innerHTML = "";
    Object.keys(REGIONS).forEach(function (k) {
      var r = REGIONS[k];
      var o = document.createElement("option");
      o.value = k;
      o.textContent = r.name + (r.status === "ready" ? "" : "（待补充）");
      sel.appendChild(o);
    });
    sel.value = S.region.id;
    sel.onchange = function () { switchRegion(this.value); };
  }

  function renderRoutes() {
    var box = $("#routeList");
    box.innerHTML = "";
    ROUTES.filter(function (r) { return r.region === S.region.id; }).forEach(function (r) {
      var st = routeStats(r);
      var d = document.createElement("div");
      d.className = "rt" + (S.route && S.route.id === r.id ? " on" : "");
      d.innerHTML = '<span class="dot" style="background:' + r.color + '"></span>' +
        '<div><div class="n">' + esc(r.name) + "</div>" +
        '<div class="m">' + r.days + " 天 · 约 " + st.km + " km · " + r.style + "</div></div>";
      d.onclick = function () { S.route = r; renderRoutes(); drawRoute(S.region); updateLegend(); };
      box.appendChild(d);
    });
  }

  function updateLegend() {
    var lg = $("#lgTitle"), tx = $("#lgText");
    lg.textContent = S.region.name;
    if (S.route) {
      var st = routeStats(S.route);
      tx.innerHTML = S.route.name + "<br>约 " + st.km + " km · 纯开车约 " + fmtDrive(st.km);
    } else {
      tx.textContent = "点任意圆点看详情 · 左栏切换路线";
    }
  }

  function switchRegion(id) {
    S.region = REGIONS[id];
    S.poiId = null;
    CH.sel = null;
    closePoi();
    setViewBox(S.region);
    applyView();
    drawBase(S.region);
    if (S.region.hubMode) {
      gPoi.innerHTML = ""; gRoute.innerHTML = "";
      S.route = null;
      drawChinaNet();
      renderRoutes();
      drawChina(S.region);
      updateLegend();
      $("#lgText").textContent = "点城市看直达 · 滚动滚轮缩放";
      $("#subtitle").textContent = S.region.subtitle || S.region.name;
      $("#plist").innerHTML = "<div class='it' style='cursor:default;color:var(--muted)'>点地图上的城市看直达</div>";
      $("#chips").innerHTML = "";
      clearMeasure();
      return;
    }
    drawHubs();
    drawPois(S.region);
    S.route = (ROUTES.filter(function (r) { return r.region === id; })[0]) || null;
    drawRoute(S.region);
    renderRoutes();
    drawChina(S.region);
    updateLegend();
    S.tags = new Set();
    renderChips();
    renderList();
    clearMeasure();
    $("#subtitle").textContent = S.region.subtitle || S.region.name;

    var todo = S.region.status !== "ready";
    var old = $("#todoMsg");
    if (old) old.remove();
    if (todo) {
      var m = document.createElement("div");
      m.id = "todoMsg";
      m.style.cssText = "position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;" +
        "background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:22px 26px;max-width:420px;" +
        "box-shadow:var(--shadow);font-size:13px;line-height:1.9;color:var(--muted)";
      m.innerHTML = "<b style='color:var(--ink);font-size:15px'>" + esc(S.region.name) + " 还没接入</b><br>" +
        "接入方法：把该地区的行政区划 GeoJSON 放到 data/geo/，在 data/pois.js 追加点位，" +
        "再在 data/regions.js 里把 status 改成 ready。";
      $("#stage").appendChild(m);
    }
  }

  /* ---------------- 交互 ---------------- */
function bindView() {
    var drag = null;
    svg.addEventListener("mousedown", function (e) {
      if (e.target.closest(".poi") || e.target.closest(".cluster")) return;
      drag = { x: e.clientX, y: e.clientY, cx: S.view.cx, cy: S.view.cy };
      svg.classList.add("drag");
    });
    window.addEventListener("mousemove", function (e) {
      if (!drag) return;
      var perX = S.view.w / (svg.clientWidth || 1000);
      S.view.cx = drag.cx - (e.clientX - drag.x) * perX;
      S.view.cy = drag.cy - (e.clientY - drag.y) * perX;
      applyView();
    });
    window.addEventListener("mouseup", function () { drag = null; svg.classList.remove("drag"); });

    svg.addEventListener("wheel", function (e) {
      e.preventDefault();
      var p = toViewBox(e.clientX, e.clientY);
      var z = clamp(Math.pow(1.0016, -e.deltaY), 0.85, 1.18);
      var w2 = clamp(S.view.w * z, S.base.w / 16, S.base.w * 1.15);
      z = w2 / S.view.w;
      S.view.cx = p.x + (S.view.cx - p.x) * z;
      S.view.cy = p.y + (S.view.cy - p.y) * z;
      S.view.w = w2;
      applyView();
    }, { passive: false });

    function zoom(f) {
      // 底图打开时交给 Leaflet，滚轮和按钮步进才一致
      if (S.tile !== "off" && LF.map) {
        var step = Math.log(1 / f) / Math.LN2;   // 1.4 倍 ≈ 0.485 级
        LF.map.setZoom(LF.map.getZoom() + step);
        return;
      }
      var w2 = clamp(S.view.w * f, S.base.w / 24, S.base.w * 1.15);
      S.view.w = w2;
      applyView();
    }
    $("#zin").onclick = function () { zoom(1 / 1.4); };
    $("#zout").onclick = function () { zoom(1.4); };
    $("#zreset").onclick = function () {
      if (S.tile !== "off" && LF.map) {
        S.view = { cx: S.base.x + S.base.w / 2, cy: S.base.y + S.base.h / 2, w: S.base.w };
        applyView();
        pushViewToLeaflet();
        return;
      }
      S.view = { cx: S.base.x + S.base.w / 2, cy: S.base.y + S.base.h / 2, w: S.base.w };
      applyView();
    };

    svg.addEventListener("click", function (e) {
      if (!e.target.closest(".poi") && !e.target.closest(".cluster")) closePoi();
    });
  }


  function bindUI() {
    $("#lyAdmin").onchange = function () {
      S.layers.admin = this.checked;
      gDist.style.display = this.checked ? "" : "none";
      gCtx.style.display = this.checked ? "" : "none";
    };
    $("#lyLabel").onchange = function () {
      S.layers.label = this.checked;
      gLab.style.display = this.checked ? "" : "none";
    };
    $("#lyPoi").onchange = function () {
      S.layers.poi = this.checked;
      gPoi.style.display = this.checked ? "" : "none";
    };
    $("#lyRoute").onchange = function () {
      S.layers.route = this.checked;
      gRoute.style.display = this.checked ? "" : "none";
    };
    $("#fs").addEventListener("input", function () {
      S.fs = (+this.value) / 100;
      $("#fsV").textContent = this.value + "%";
      rescale();
    });

    Array.prototype.forEach.call($("#tileSeg").querySelectorAll("button"), function (b) {
      b.onclick = function () {
        Array.prototype.forEach.call($("#tileSeg").querySelectorAll("button"), function (x) {
          x.classList.toggle("on", x === b);
        });
        S.tile = b.getAttribute("data-t");
        drawTiles();
      };
    });

    $("#lyHub").onchange = function () {
      S.layers.hub = this.checked;
      drawHubs();
    };

    $("#lyDist").onchange = function () {
      S.layers.dist = this.checked;
      if (S.route) drawRoute(S.region);
    };

    $("#themeSeg").addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      Array.prototype.forEach.call(this.children, function (x) { x.classList.remove("on"); });
      b.classList.add("on");
      S.theme = b.dataset.th;
      document.body.setAttribute("data-theme", S.theme);
      drawRoute(S.region);
    });

    $("#measureBtn").onclick = function () {
      S.measureOn = !S.measureOn;
      this.className = "btn" + (S.measureOn ? " primary" : "");
      this.textContent = S.measureOn ? "📏 测距中（再点一次退出）" : "📏 测距：点两个点";
      clearMeasure();
    };

    $("#trBtn").onclick = openTransport;
    $("#trClose").onclick = function () { $("#tr").classList.remove("open"); };
  }

  /* ---------------- 搜索 / 筛选 / 定位 ---------------- */
  // 点位类型：颜色 + 中文名（图例和数据都靠这张表）
  var TYPES = {
    city:      { name: "城镇", c: "#2f8f6b" },
    grassland: { name: "草原", c: "#7aa93c" },
    wetland:   { name: "湿地", c: "#3fa08f" },
    lake:      { name: "湖泊", c: "#2b7fd4" },
    forest:    { name: "山林", c: "#2e6b4f" },
    village:   { name: "村落", c: "#8a5cf5" },
    culture:   { name: "人文", c: "#c0562f" },
    monument:  { name: "纪念地", c: "#8c6d31" },
    port:      { name: "口岸", c: "#b0457a" },
    station:   { name: "车站", c: "#4a4a4a" },
    ski:       { name: "冰雪", c: "#4d9fd0" }
  };

  // 具体点位归到哪一类（数据里保留原始 type，这里只做展示层映射）
  var TYPE_MAP = {
    "hailar": "city", "ergun-city": "city", "arxan-city": "city",
    "morigele": "grassland", "qixianhu": "grassland",
    "ergun-wetland": "wetland", "caidaihe": "wetland",
    "hulun-lake": "lake", "wusu-lake": "lake", "dujuan": "lake",
    "baihualin": "forest", "mordaoga": "forest", "genhe": "forest",
    "arxan-forest": "forest", "chaihe": "forest", "arxan-tianchi": "forest",
    "tuofengling": "forest", "budonghe": "forest", "arxan-deer": "forest",
    "enshi": "village", "shiwei": "village", "linjiang": "village",
    "taiping": "village", "snow-village": "village", "heishantou": "village",
    "jinzhanghan": "culture", "taowa": "culture", "wedding-palace": "culture",
    "mengma": "culture",
    "nomonhan": "monument",
    "manzhouli-guomen": "port",
    "arxan-station": "station",
    "arxan-ski": "ski", "laoyingzui": "grassland"
  };

  function poiType(p) { return TYPE_MAP[p.id] || p.type || "culture"; }
  function poiColor(p) { var ty = TYPES[poiType(p)]; return ty ? ty.c : "#888"; }

  function regionPois() {
    // 一个地图区域可以包含多个点位分区（呼伦贝尔 hlbe + 兴安盟 xam）
    var zones = S.region.poiRegions || [S.region.id];
    return POIS.filter(function (p) { return zones.indexOf(p.region) >= 0; });
  }

  function renderChips() {
    var box = $("#chips"); box.innerHTML = "";
    var m = {};
    regionPois().forEach(function (p) { (p.tags || []).forEach(function (t) { m[t] = (m[t] || 0) + 1; }); });
    Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }).slice(0, 8).forEach(function (t) {
      var b = document.createElement("button");
      b.textContent = t;
      if (S.tags.has(t)) b.className = "on";
      b.onclick = function () {
        if (S.tags.has(t)) S.tags.delete(t); else S.tags.add(t);
        renderChips(); renderList();
      };
      box.appendChild(b);
    });
  }

  function renderList() {
    var box = $("#plist"); box.innerHTML = "";
    var q = ($("#q").value || "").trim().toLowerCase();
    var list = regionPois().filter(function (p) {
      if (S.tags.size) {
        var ok = false;
        (p.tags || []).forEach(function (t) { if (S.tags.has(t)) ok = true; });
        if (!ok) return false;
      }
      if (!q) return true;
      return (p.name + " " + (p.tags || []).join(" ") + " " + p.intro).toLowerCase().indexOf(q) >= 0;
    });
    if (!list.length) { box.innerHTML = '<div class="em">没有匹配的点位</div>'; return; }
    list.forEach(function (p) {
      var d = document.createElement("div");
      d.className = "it" + (S.poiId === p.id ? " on" : "");
      d.innerHTML = '<span class="tp" style="background:' + poiColor(p) + '"></span>' + p.name;
      d.onclick = function () { focusPoi(p.id); };
      box.appendChild(d);
    });
  }

function focusPoi(id) {
    var p = null;
    POIS.forEach(function (x) { if (x.id === id) p = x; });
    if (!p) return;
    var xy = P(p.lng, p.lat);
    S.view.w = Math.min(S.view.w, S.base.w / 2.6);
    S.view.cx = xy[0];
    S.view.cy = xy[1];
    applyView();
    openPoi(id);
  }


  /* ---------------- 本地照片（只存本机浏览器） ---------------- */
  var imgInput = null;

  function getLocal(id) {
    try { return JSON.parse(localStorage.getItem("poiimg:" + id) || "[]"); } catch (e) { return []; }
  }
  function setLocal(id, arr) {
    try { localStorage.setItem("poiimg:" + id, JSON.stringify(arr)); }
    catch (e) { setTipMsg("浏览器存储满了，删掉几张再加"); }
  }
  function setTipMsg(s) {
    var el = document.getElementById("tipMsg");
    if (el) { el.textContent = s; el.style.display = "block"; setTimeout(function () { el.style.display = "none"; }, 2400); }
  }
  function shrink(file, cb) {
    var fr = new FileReader();
    fr.onload = function () {
      var im = new Image();
      im.onload = function () {
        var max = 1100, k = Math.min(1, max / Math.max(im.width, im.height));
        var c = document.createElement("canvas");
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        cb(c.toDataURL("image/jpeg", 0.86));
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  /* ---------------- 图片放大查看 ---------------- */
  var LB = { list: [], i: 0, scale: 1 };

  function lbShow() {
    var box = $("#lightbox"), img = $("#lbImg");
    if (!box || !LB.list.length) return;
    box.hidden = false;
    LB.scale = 1;
    img.classList.remove("zoom");
    img.style.transform = "scale(1)";
    img.src = LB.list[LB.i];
    $("#lbPrev").style.display = LB.list.length > 1 ? "block" : "none";
    $("#lbNext").style.display = LB.list.length > 1 ? "block" : "none";
  }

  function lbClose() {
    var box = $("#lightbox");
    if (box) box.hidden = true;
    var img = $("#lbImg");
    if (img) img.src = "";
  }

  function openLightbox(list, i) {
    LB.list = list.slice();
    LB.i = i || 0;
    lbShow();
  }

  function lbStep(d) {
    if (LB.list.length < 2) return;
    LB.i = (LB.i + d + LB.list.length) % LB.list.length;
    LB.scale = 1;
    var img = $("#lbImg");
    img.classList.remove("zoom");
    img.style.transform = "scale(1)";
    img.src = LB.list[LB.i];
  }

  function bindLightbox() {
    var box = $("#lightbox");
    if (!box || box.dataset.bound) return;
    box.dataset.bound = "1";
    $("#lbClose").onclick = lbClose;
    $("#lbPrev").onclick = function (e) { e.stopPropagation(); lbStep(-1); };
    $("#lbNext").onclick = function (e) { e.stopPropagation(); lbStep(1); };
    box.addEventListener("click", function (e) {
      if (e.target === box) lbClose();
    });
    var img = $("#lbImg");
    img.addEventListener("click", function (e) {
      e.stopPropagation();
      LB.scale = LB.scale > 1 ? 1 : 2;
      img.classList.toggle("zoom", LB.scale > 1);
      img.style.transform = "scale(" + LB.scale + ")";
    });
    img.addEventListener("wheel", function (e) {
      e.preventDefault();
      LB.scale = clamp(LB.scale * (e.deltaY < 0 ? 1.15 : 1 / 1.15), 1, 6);
      img.classList.toggle("zoom", LB.scale > 1);
      img.style.transform = "scale(" + LB.scale + ")";
    }, { passive: false });
    document.addEventListener("keydown", function (e) {
      if (box.hidden) return;
      if (e.key === "Escape") lbClose();
      else if (e.key === "ArrowLeft") lbStep(-1);
      else if (e.key === "ArrowRight") lbStep(1);
    });
  }

  function buildGallery(poi) {
    var gal = $("#gal");
    if (!gal) return;

    function paint() {
      gal.innerHTML = "";
      var loc = getLocal(poi.id);
      loc.forEach(function (src, idx) {
        var wrap = document.createElement("div");
        wrap.style.position = "relative";
        var im = document.createElement("img");
        im.src = src;
        im.onclick = function () { window.open(src, "_blank"); };
        var x = document.createElement("button");
        x.textContent = "×";
        x.style.cssText = "position:absolute;right:4px;top:4px;width:20px;height:20px;border-radius:50%;" +
          "border:0;background:rgba(0,0,0,.55);color:#fff;cursor:pointer;line-height:1;font-size:13px";
        x.onclick = function (ev) { ev.stopPropagation(); loc.splice(idx, 1); setLocal(poi.id, loc); paint(); };
        wrap.appendChild(im); wrap.appendChild(x);
        gal.appendChild(wrap);
      });

      if (!loc.length) {
        // 没有自己的照片时，先给一张按类型画的示意图（明确标注，不当实拍）
        var fig = document.createElement("div");
        fig.style.cssText = "position:relative;grid-column:1/-1";
        var ill = document.createElement("img");
        var illKey = "assets/type/" + poiType(poi) + ".svg";
        ill.src = (window.EMBEDDED && window.EMBEDDED[illKey]) || illKey;
        ill.alt = "";
        ill.style.cssText = "width:100%;height:auto;border-radius:8px;display:block;background:var(--line)";
        var badge = document.createElement("span");
        badge.textContent = "示意图 · 非实地照片";
        badge.style.cssText = "position:absolute;left:8px;bottom:8px;background:rgba(0,0,0,.55);color:#fff;" +
          "font-size:11px;padding:2px 8px;border-radius:999px;letter-spacing:.02em";
        fig.appendChild(ill);
        fig.appendChild(badge);
        gal.appendChild(fig);

        // 自己放进 assets/<点位置id>/1.jpg 的真照片会盖掉示意图
        for (var i = 1; i <= 3; i++) {
          (function (n) {
            var im = new Image();
            im.onload = function () {
              if (fig.parentNode) fig.remove();
              gal.insertBefore(im, gal.firstChild);
              bindGalleryZoom();
            };
            var imgKey = "assets/" + poi.id + "/" + n + ".jpg";
            im.src = (window.EMBEDDED && window.EMBEDDED[imgKey]) || imgKey;
          })(i);
        }
      }

      var add = document.createElement("button");
      add.className = "btn";
      add.style.gridColumn = "1/-1";
      add.textContent = "＋ 添加本地照片";
      add.onclick = function () { imgInput.click(); };
      gal.appendChild(add);
    }

    if (!imgInput) {
      imgInput = document.createElement("input");
      imgInput.type = "file";
      imgInput.accept = "image/*";
      imgInput.multiple = true;
      imgInput.style.display = "none";
      document.body.appendChild(imgInput);
    }
    imgInput.onchange = function () {
      var files = Array.prototype.slice.call(imgInput.files || []);
      if (!files.length) return;
      var loc = getLocal(poi.id), left = files.length;
      files.forEach(function (f) {
        shrink(f, function (url) {
          loc.push(url);
          if (--left === 0) { setLocal(poi.id, loc); paint(); }
        });
      });
      imgInput.value = "";
    };

    // 直接拖图片到画廊也能加
    gal.ondragover = function (e) { e.preventDefault(); };
    gal.ondrop = function (e) {
      e.preventDefault();
      var files = Array.prototype.slice.call(e.dataTransfer.files || []);
      if (!files.length) return;
      var loc = getLocal(poi.id), left = files.length;
      files.forEach(function (f) {
        shrink(f, function (url) {
          loc.push(url);
          if (--left === 0) { setLocal(poi.id, loc); paint(); }
        });
      });
    };

    paint();
    bindLightbox();
    bindGalleryZoom();
  }

  function bindGalleryZoom() {
    var gal = $("#gal");
    if (!gal) return;
    var imgs = Array.prototype.slice.call(gal.querySelectorAll("img")).filter(function (im) {
      return im.src && im.src.indexOf("assets/type/") < 0 && im.offsetParent !== null;
    });
    imgs.forEach(function (im, idx) {
      im.style.cursor = "zoom-in";
      im.onclick = function (e) {
        e.stopPropagation();
        openLightbox(imgs.map(function (x) { return x.src; }), idx);
      };
    });
  }

  /* ---------------- 启动 ---------------- */
  function boot() {
    renderRegions();
    setViewBox(S.region);
    applyView();
    drawBase(S.region);
    drawHubs();
    drawPois(S.region);
    S.route = ROUTES.filter(function (r) { return r.region === S.region.id; })[0] || null;
    drawRoute(S.region);
    renderRoutes();
    drawChina(S.region);
    updateLegend();
    $("#subtitle").textContent = S.region.subtitle;
    bindView();
    bindUI();
    renderChips();
    renderList();
    $("#q").addEventListener("input", renderList);
    $("#menuBtn").addEventListener("click", function () { $("#side").classList.toggle("open"); });
    $("#side").addEventListener("click", function (e) {
      if (e.target.closest(".it") && window.innerWidth <= 820) $("#side").classList.remove("open");
    });
    computeUP();
    rescale();
    window.addEventListener("resize", function () { computeUP(); rescale(); });

    // 深链：#poi=<id> 直接打开某个点位
    var m = /poi=([\w-]+)/.exec(location.hash || "");
    if (m) openPoi(m[1]);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
