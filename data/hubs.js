/* 交通枢纽与干线（示意）
 * 坐标按公开地图粗定位，线路是走向示意，不是精确轨迹。
 * regions 指定这组枢纽属于哪个区域，切换区域时不会串场。
 */
window.HUBS = [
  { id: "hld", name: "海拉尔东山机场", code: "HLD", type: "air", lng: 119.82, lat: 49.20, regions: ["hlbe"] },
  { id: "nzh", name: "满洲里西郊机场", code: "NZH", type: "air", lng: 117.30, lat: 49.57, regions: ["hlbe"] },
  { id: "yie", name: "阿尔山伊尔施机场", code: "YIE", type: "air", lng: 119.72, lat: 47.31, regions: ["hlbe"] },
  { id: "hlh", name: "乌兰浩特义勒力特机场", code: "HLH", type: "air", lng: 122.05, lat: 46.15, regions: ["hlbe"] },

  { id: "r-hailar", name: "海拉尔站", type: "rail", lng: 119.736, lat: 49.212, regions: ["hlbe"] },
  { id: "r-manzhouli", name: "满洲里站", type: "rail", lng: 117.44, lat: 49.59, regions: ["hlbe"] },
  { id: "r-yakeshi", name: "牙克石站", type: "rail", lng: 120.73, lat: 49.28, regions: ["hlbe"] },
  { id: "r-genhe", name: "根河站", type: "rail", lng: 121.52, lat: 50.78, regions: ["hlbe"] },
  { id: "r-yitulihe", name: "伊图里河站", type: "rail", lng: 121.55, lat: 50.42, regions: ["hlbe"] },
  { id: "r-moerdaoga", name: "莫尔道嘎站", type: "rail", lng: 120.67, lat: 51.29, regions: ["hlbe"] },
  { id: "r-arxan", name: "阿尔山站", type: "rail", lng: 119.94, lat: 47.18, regions: ["hlbe"] },
  { id: "r-wulanhot", name: "乌兰浩特站", type: "rail", lng: 122.07, lat: 46.08, regions: ["hlbe"] },
  { id: "r-zhalantun", name: "扎兰屯站", type: "rail", lng: 122.74, lat: 48.01, regions: ["hlbe"] }
];

/* 干线：铁路为实线，航线为虚线 */
window.HUB_LINKS = [
  { name: "滨洲线", mode: "rail", path: ["r-manzhouli", "r-hailar", "r-yakeshi"] },
  { name: "牙林线", mode: "rail", path: ["r-yakeshi", "r-yitulihe", "r-genhe", "r-moerdaoga"] },
  { name: "白阿线", mode: "rail", path: ["r-arxan", "r-wulanhot"] }
];
