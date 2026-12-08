/* ============================================================
 * 区域注册表 —— 这就是「以后加长白山、南昌」的接口
 *
 * 新增一个地区只要三步：
 *   1. 把该地区的行政区划 GeoJSON 放进 data/geo/（可从
 *      https://geo.datav.aliyun.com/areas_v3/bound/<adcode>_full.json 取）
 *   2. 在 data/pois.js 里按同样字段追加点位，region 填这个 id
 *   3. 在下面 REGIONS 里加一条，status 写 "ready"
 * 页面会自动多出一个可切换的区域，其余功能（图层、详情、路线、
 * 交通窗格）全部复用，不需要再写代码。
 * ============================================================ */
window.REGIONS = {
  hlbe: {
    id: "hlbe",
    name: "呼伦贝尔 · 阿尔山",
    subtitle: "内蒙古东北部 · 草原 / 湿地 / 火山",
    status: "ready",
    // 主图边界（市/盟级，含下辖旗市区）
    geo: ["hlbe.json", "xam.json"],
    // 这个区域包含哪些点位分区：呼伦贝尔 + 兴安盟（阿尔山）
    poiRegions: ["hlbe", "xam"],
    // 省级轮廓，用来做淡色底和「所在位置」参照
    context: "nmg.json",
    // 主图取景范围 [西, 南, 东, 北]
    bbox: [115.6, 46.0, 122.6, 52.7],
    // 在中国地图上的高亮区域（省级 GeoJSON 文件名）
    chinaHighlight: "nmg.json",
    // 默认视图中心
    center: [119.8, 49.4]
  },

  wlb: {
    id: "wlb",
    name: "乌兰布统 · 塞罕坝",
    subtitle: "赤峰克什克腾旗 · 雪原 / 白桦 / 冰湖",
    status: "ready",
    // 主图：克什克腾旗（乌兰布统所在旗）+ 围场（御道口/塞罕坝在南侧）+ 多伦（西侧）
    geo: ["kq.json", "weichang.json", "duolun.json"],
    poiRegions: ["wlb"],
    context: "nmg.json",
    bbox: [116.82, 42.05, 117.86, 42.92],
    chinaHighlight: "nmg.json",
    center: [117.27, 42.50]
  },

  china: {
    id: "china",
    name: "全国 · 交通态势",
    subtitle: "主要机场与高铁枢纽 · 点击看直达",
    status: "ready",
    geo: ["china.json"],
    poiRegions: [],
    hubMode: true,
    context: null,
    bbox: [73.0, 17.0, 136.0, 54.0],
    chinaHighlight: null,
    center: [100.0, 34.5]
  },

  cbs: {
    id: "cbs",
    name: "长白山 · 北坡 / 西坡",
    subtitle: "吉林东南部 · 天池 / 温泉 / 雾凇",
    status: "ready",
    // 主图：安图（北坡）+ 抚松（西坡 / 万达）+ 长白县（望天鹅）
    geo: ["antu.json", "fusong.json", "changbai.json"],
    poiRegions: ["cbs"],
    context: "jilin.json",
    bbox: [127.45, 41.52, 128.25, 42.60],
    chinaHighlight: "jilin.json",
    center: [127.85, 42.05]
  },

  nc: {
    id: "nc",
    name: "南昌 · 情侣线",
    subtitle: "江西 · 滕王阁 / 赣江夜景",
    status: "ready",
    // 主图：南昌市 9 个区县（老城 + 红谷滩 + 新建/梅岭）
    geo: ["nanchang.json"],
    poiRegions: ["nc"],
    context: "jiangxi.json",
    bbox: [115.73, 28.60, 116.00, 29.07],
    chinaHighlight: "jiangxi.json",
    center: [115.87, 28.83]
  },

  zj: {
    id: "zj",
    name: "浙西皖南 · 家乡环线",
    subtitle: "龙游 / 金华 / 衢州 / 杭州 / 黄山 / 建德 / 东阳 / 上饶",
    status: "ready",
    // 主图：杭州 + 金华 + 衢州 + 黄山 + 上饶，共 47 个区县
    geo: ["hangzhou.json", "jinhua.json", "quzhou.json", "huangshan.json", "shangrao.json"],
    poiRegions: ["zj"],
    context: null,
    bbox: [117.05, 27.95, 120.60, 30.50],
    chinaHighlight: null,
    center: [118.80, 29.20]
  },

  zjj: {
    id: "zjj",
    name: "张家界 · 峰林",
    subtitle: "湖南 · 武陵源 / 天门山 / 大峡谷",
    status: "ready",
    // 主图：永定 + 武陵源 + 慈利 + 桑植
    geo: ["zhangjiajie.json"],
    poiRegions: ["zjj"],
    context: "hunan.json",
    bbox: [110.22, 29.02, 110.75, 29.43],
    chinaHighlight: "hunan.json",
    center: [110.48, 29.22]
  }
};
